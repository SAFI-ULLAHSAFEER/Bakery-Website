import { prisma } from "@/lib/prisma";
import { queueNotification } from "@/lib/providers";
import { BUSINESS_TZ, businessDateParts } from "@/lib/dates";
import type { Campaign } from "@prisma/client";

const consentFor: Record<string, string> = {
  WHATSAPP: "MARKETING_WHATSAPP",
  SMS: "MARKETING_SMS",
  EMAIL: "MARKETING_EMAIL",
};

function businessDayKey(date: Date = new Date()) {
  const { year, month, day } = businessDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function businessWeekday(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: BUSINESS_TZ, weekday: "short" }).format(date);
}

export async function dispatchCampaign(campaign: Campaign) {
  const now = new Date();
  const inactiveCutoff = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const customers = await prisma.customer.findMany({
    where: {
      deletedAt: null,
      isActive: true,
      ...(campaign.channel === "EMAIL" ? { email: { not: null } } : {}),
      ...(campaign.audience === "INACTIVE_60"
        ? { OR: [{ lastVisitAt: null }, { lastVisitAt: { lt: inactiveCutoff } }] }
        : {}),
      ...(campaign.audience === "BIRTHDAY_MONTH" ? { birthDate: { not: null } } : {}),
    },
    include: { consents: true },
    take: 1000,
  });

  const audience =
    campaign.audience === "BIRTHDAY_MONTH"
      ? customers.filter(
          (customer) => customer.birthDate && businessDateParts(customer.birthDate).month === businessDateParts(now).month
        )
      : customers;

  const consentType = consentFor[campaign.channel];
  const recipients = audience.filter((customer) => {
    if (campaign.channel === "EMAIL") return Boolean(customer.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email));
    const consent = customer.consents.find((c) => c.type === consentType);
    return Boolean(consent?.granted);
  });

  let sent = 0;
  const BATCH_SIZE = 5;
  for (let index = 0; index < recipients.length; index += BATCH_SIZE) {
    const batch = recipients.slice(index, index + BATCH_SIZE);
    const results = await Promise.all(
      batch.map((customer) =>
        queueNotification({
          customerId: customer.id,
          recipient: campaign.channel === "EMAIL" ? customer.email : customer.mobile,
          channel: campaign.channel,
          event: "campaign.send",
          payload: { campaignId: campaign.id, name: campaign.name, message: campaign.message, locale: customer.locale },
        })
      )
    );
    sent += results.filter((result) => result?.status === "SENT").length;
  }

  await prisma.campaign.update({
    where: { id: campaign.id },
    data: {
      status: campaign.recurrence === "WEEKLY" ? "SCHEDULED" : "SENT",
      sentAt: now,
      sentCount: sent,
      lastRunOn: businessDayKey(now),
    },
  });
  return sent;
}

export async function sendDueCampaigns(now = new Date()) {
  const scheduled = await prisma.campaign.findMany({
    where: { status: "SCHEDULED" },
    orderBy: { createdAt: "asc" },
  });

  const results: { id: string; name: string; sent?: number; skipped?: string; error?: string }[] = [];
  for (const campaign of scheduled) {
    if (campaign.recurrence === "WEEKLY") {
      if (campaign.scheduledAt && campaign.scheduledAt > now) continue;
      const weekday = businessWeekday(now);
      if (weekday !== "Mon" && weekday !== "Fri") {
        results.push({ id: campaign.id, name: campaign.name, skipped: `not a Mon/Fri send day (${weekday})` });
        continue;
      }
      if (campaign.lastRunOn === businessDayKey(now)) {
        results.push({ id: campaign.id, name: campaign.name, skipped: "already sent today" });
        continue;
      }
    } else if (!campaign.scheduledAt || campaign.scheduledAt > now) {
      continue;
    }

    try {
      const sent = await dispatchCampaign(campaign);
      results.push({ id: campaign.id, name: campaign.name, sent });
    } catch (error) {
      results.push({ id: campaign.id, name: campaign.name, error: error instanceof Error ? error.message : "dispatch failed" });
    }
  }
  return results;
}
