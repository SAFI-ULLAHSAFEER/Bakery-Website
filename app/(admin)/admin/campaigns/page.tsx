import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDateTime } from "@/lib/dates";
import { StatusBadge } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { saveCampaignAction, sendCampaignAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Campaigns · Admin" };

export default async function AdminCampaignsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "campaigns.manage")) redirect("/admin");

  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: "desc" } });
  const live = process.env.MESSAGING_MODE === "live";
  const emailAudience = await prisma.customer.count({
    where: {
      deletedAt: null,
      isActive: true,
      email: { not: null },
      consents: { some: { type: "MARKETING_EMAIL", granted: true } },
    },
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-4">
        <div>
          <p className="eyebrow">Marketing</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Campaigns</h1>
          <p className="text-sm text-ink/65">
            {live
              ? "Live mode — email campaigns are delivered through the bakery Gmail account. WhatsApp and SMS still need their provider credentials."
              : "Sandbox mode logs every message to the outbox — no real sends leave the app."}
          </p>
        </div>
        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-display text-lg font-semibold">{campaign.name}</p>
                  <p className="text-xs text-ink/60">
                    {campaign.channel} · audience {campaign.audience.replaceAll("_", " ").toLowerCase()}
                    {campaign.recurrence === "WEEKLY" ? " · weekly Mon & Fri" : ""}
                  </p>
                </div>
                <StatusBadge status={campaign.status} />
              </div>
              <p className="mt-2 rounded-xl bg-cream/70 p-3 text-xs leading-relaxed text-ink/70">{campaign.message}</p>
              <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-ink/60">
                <span>
                  {campaign.status === "SCHEDULED"
                    ? campaign.recurrence === "WEEKLY"
                      ? `Recurring Mon & Fri${campaign.lastRunOn ? ` · last run ${campaign.lastRunOn} · ${campaign.sentCount} messages` : " · not run yet"}`
                      : `Scheduled ${formatDateTime(campaign.scheduledAt)}`
                    : campaign.sentAt
                      ? `Sent ${formatDateTime(campaign.sentAt)} · ${campaign.sentCount} messages`
                      : "Draft — not sent"}
                </span>
                {campaign.status === "DRAFT" || campaign.status === "SCHEDULED" ? (
                  <ActionForm action={sendCampaignAction} submitLabel="Send now" size="sm" className="min-w-28" confirm="Send this campaign to the audience?">
                    <input type="hidden" name="campaignId" value={campaign.id} />
                  </ActionForm>
                ) : null}
              </div>
            </div>
          ))}
          {!campaigns.length ? <p className="rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-ink/60">No campaigns yet.</p> : null}
        </div>
      </div>

      <ActionForm action={saveCampaignAction} submitLabel="Save campaign" className="h-fit rounded-2xl border border-ink/10 bg-white/70 p-5">
        <h2 className="font-display text-xl font-semibold">New campaign</h2>
        <div className="mt-3 space-y-3">
          <Field label="Name" htmlFor="name"><Input id="name" name="name" placeholder="Weekend shawarma promo" required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Channel"
              htmlFor="channel"
              hint={
                emailAudience
                  ? `Email audience: ${emailAudience} opted-in customer${emailAudience === 1 ? "" : "s"}.`
                  : "No customers have opted in to email yet."
              }
            >
              <Select id="channel" name="channel" defaultValue="WHATSAPP">
                <option value="WHATSAPP">WhatsApp</option>
                <option value="SMS">SMS</option>
                <option value="EMAIL">Email</option>
              </Select>
            </Field>
            <Field label="Audience" htmlFor="audience">
              <Select id="audience" name="audience" defaultValue="ALL">
                <option value="ALL">All customers</option>
                <option value="INACTIVE_60">Inactive 60 days</option>
                <option value="BIRTHDAY_MONTH">Birthday month</option>
              </Select>
            </Field>
          </div>
          <Field label="Message" htmlFor="message" hint="Use the customer's name in your copy.">
            <Textarea id="message" name="message" placeholder="Hi! Fresh shawarma today — show this message for Rs 20 off." required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Schedule" htmlFor="recurrence" hint="Weekly sends automatically every Monday & Friday.">
              <Select id="recurrence" name="recurrence" defaultValue="NONE">
                <option value="NONE">One-time / draft</option>
                <option value="WEEKLY">Weekly · Mon & Fri</option>
              </Select>
            </Field>
            <Field label="One-time send at" htmlFor="scheduledAt" hint="Optional — ignored for weekly.">
              <Input id="scheduledAt" name="scheduledAt" type="datetime-local" />
            </Field>
          </div>
        </div>
      </ActionForm>
    </div>
  );
}
