import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { formatDateTime } from "@/lib/dates";
import { StatusBadge } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { deleteCampaignAction, saveCampaignAction, sendCampaignAction, toggleCampaignPopupAction } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Campaigns · Admin" };

function toLocalInput(date: Date | null) {
  if (!date) return "";
  return new Date(date.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

export default async function AdminCampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/staff/login");
  if (!can(staff, "campaigns.manage")) redirect("/admin");

  const { edit } = await searchParams;
  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: "desc" } });
  const editing = edit
    ? campaigns.find(
        (campaign) =>
          campaign.id === edit && (campaign.status === "DRAFT" || campaign.status === "SCHEDULED")
      )
    : undefined;
  const live = process.env.MESSAGING_MODE === "live";
  const emailAudience = await prisma.customer.count({
    where: {
      deletedAt: null,
      isActive: true,
      email: { not: null },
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
                <div className="flex flex-wrap items-center gap-2">
                  {campaign.showOnSite ? (
                    <span className="rounded-full bg-laam-sand/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink/70">
                      Website popup
                    </span>
                  ) : null}
                  <StatusBadge status={campaign.status} />
                </div>
              </div>
              <p className="mt-2 rounded-xl bg-cream/70 p-3 text-xs leading-relaxed text-ink/70">{campaign.message}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-ink/60">
                <span>
                  {campaign.status === "SCHEDULED"
                    ? campaign.recurrence === "WEEKLY"
                      ? `Recurring Mon & Fri${campaign.lastRunOn ? ` · last run ${campaign.lastRunOn} · ${campaign.sentCount} messages` : " · not run yet"}`
                      : `Scheduled ${formatDateTime(campaign.scheduledAt)}`
                    : campaign.sentAt
                      ? `Sent ${formatDateTime(campaign.sentAt)} · ${campaign.sentCount} messages`
                      : "Draft — not sent"}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {campaign.status === "DRAFT" || campaign.status === "SCHEDULED" ? (
                    <Link
                      href={`/admin/campaigns?edit=${campaign.id}`}
                      className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold transition hover:bg-ink/5"
                    >
                      Edit
                    </Link>
                  ) : null}
                  <ActionForm
                    action={toggleCampaignPopupAction}
                    submitLabel={campaign.showOnSite ? "Popup off" : "Popup on"}
                    size="sm"
                    variant="outline"
                    className="w-auto"
                  >
                    <input type="hidden" name="campaignId" value={campaign.id} />
                  </ActionForm>
                  <ActionForm
                    action={deleteCampaignAction}
                    submitLabel="Delete"
                    size="sm"
                    variant="danger"
                    className="w-auto"
                    confirm={`Delete campaign "${campaign.name}"? This cannot be undone.`}
                  >
                    <input type="hidden" name="campaignId" value={campaign.id} />
                  </ActionForm>
                  {campaign.status === "DRAFT" || campaign.status === "SCHEDULED" ? (
                    <ActionForm action={sendCampaignAction} submitLabel="Send now" size="sm" className="min-w-28" confirm="Send this campaign to the audience?">
                      <input type="hidden" name="campaignId" value={campaign.id} />
                    </ActionForm>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
          {!campaigns.length ? <p className="rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-ink/60">No campaigns yet.</p> : null}
        </div>
      </div>

      <ActionForm
        key={editing?.id ?? "new"}
        action={saveCampaignAction}
        submitLabel={editing ? "Update campaign" : "Save campaign"}
        className="h-fit rounded-2xl border border-ink/10 bg-white/70 p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">{editing ? "Edit campaign" : "New campaign"}</h2>
          {editing ? (
            <Link href="/admin/campaigns" className="text-xs font-semibold text-pomegranate hover:underline">
              Cancel
            </Link>
          ) : null}
        </div>
        {editing ? <input type="hidden" name="campaignId" value={editing.id} /> : null}
        <div className="mt-3 space-y-3">
          <Field label="Name" htmlFor="name"><Input id="name" name="name" placeholder="Weekend shawarma promo" defaultValue={editing?.name ?? ""} required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Channel"
              htmlFor="channel"
              hint={
                emailAudience
                  ? `Email audience: all ${emailAudience} customer${emailAudience === 1 ? "" : "s"} with an email address.`
                  : "No customers have an email address yet."
              }
            >
              <Select id="channel" name="channel" defaultValue={editing?.channel ?? "WHATSAPP"}>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="SMS">SMS</option>
                <option value="EMAIL">Email</option>
              </Select>
            </Field>
            <Field label="Audience" htmlFor="audience">
              <Select id="audience" name="audience" defaultValue={editing?.audience ?? "ALL"}>
                <option value="ALL">All customers</option>
                <option value="INACTIVE_60">Inactive 60 days</option>
                <option value="BIRTHDAY_MONTH">Birthday month</option>
              </Select>
            </Field>
          </div>
          <Field label="Message" htmlFor="message" hint="Use the customer's name in your copy.">
            <Textarea id="message" name="message" placeholder="Hi! Fresh shawarma today — show this message for Rs 20 off." defaultValue={editing?.message ?? ""} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Schedule" htmlFor="recurrence" hint="Weekly sends automatically every Monday & Friday.">
              <Select id="recurrence" name="recurrence" defaultValue={editing?.recurrence ?? "NONE"}>
                <option value="NONE">One-time / draft</option>
                <option value="WEEKLY">Weekly · Mon & Fri</option>
              </Select>
            </Field>
            <Field label="One-time send at" htmlFor="scheduledAt" hint="Optional — ignored for weekly.">
              <Input id="scheduledAt" name="scheduledAt" type="datetime-local" defaultValue={toLocalInput(editing?.scheduledAt ?? null)} />
            </Field>
          </div>
          <label className="flex items-start gap-2 rounded-xl border border-ink/10 bg-cream/50 px-3 py-2.5 text-xs text-ink/75">
            <input type="checkbox" name="showOnSite" defaultChecked={editing?.showOnSite ?? false} className="mt-0.5" />
            <span>
              <span className="block font-semibold text-ink">Show as popup on website</span>
              Visitors on the public site see this message as a popup until they dismiss it.
            </span>
          </label>
        </div>
      </ActionForm>
    </div>
  );
}
