import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

export function emailConfigured() {
  return Boolean(process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim());
}

export function emailSenderAddress() {
  return process.env.GMAIL_USER?.trim() ?? "";
}

export function mailFrom() {
  const user = emailSenderAddress();
  const name = process.env.EMAIL_FROM_NAME?.trim() || "Bab-AlYemen Bakery";
  return `"${name.replace(/"/g, "")}" <${user}>`;
}

function getTransporter() {
  if (!emailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST?.trim() || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT ?? 465),
      secure: Number(process.env.SMTP_PORT ?? 465) === 465,
      auth: {
        user: emailSenderAddress(),
        pass: process.env.GMAIL_APP_PASSWORD!.trim(),
      },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
    });
  }
  return transporter;
}

export async function verifyEmailConnection() {
  const transport = getTransporter();
  if (!transport) throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD are not set.");
  await transport.verify();
}

export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}) {
  const transport = getTransporter();
  if (!transport) {
    throw new Error("Email is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD.");
  }
  const info = await transport.sendMail({
    from: mailFrom(),
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
    replyTo: input.replyTo ?? mailboxReplyTo(),
  });
  return { messageId: info.messageId };
}

function mailboxReplyTo() {
  return process.env.EMAIL_REPLY_TO?.trim() || emailSenderAddress();
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function publicBaseUrl() {
  const explicit = process.env.EMAIL_PUBLIC_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const app = process.env.APP_URL?.trim();
  // Localhost URLs cannot load inside an inbox, so fall back to the live site.
  if (app && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(app)) return app.replace(/\/+$/, "");
  return "https://bakery-website-iota-rose.vercel.app";
}

const BRAND = {
  cream: "#faf4e8",
  sand: "#f1e6d2",
  gold: "#c99a3c",
  ink: "#1a1614",
  muted: "#6b6157",
};

function emailShell(title: string, body: string, options: { dir?: "rtl"; footerNote?: string } = {}) {
  const dirAttr = options.dir ? ` dir="${options.dir}"` : "";
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:${BRAND.cream};font-family:Georgia,'Times New Roman',serif;color:${BRAND.ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.cream};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${BRAND.sand};border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:26px 32px 4px;text-align:center;background:${BRAND.cream};">
                <img src="${publicBaseUrl()}/brand/logo/babalyemen-arch.png" width="62" height="41" alt="Bab-AlYemen" style="display:inline-block;border:0;outline:none;text-decoration:none;height:auto;" />
                <p style="margin:8px 0 0;font-size:15px;letter-spacing:4px;text-transform:uppercase;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-weight:bold;">Bab-AlYemen</p>
                <p style="margin:4px 0 20px;font-size:9px;letter-spacing:3px;text-transform:uppercase;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;">Shawarma &middot; Falafel &middot; Bakery &middot; Plaine Verte</p>
                <div style="height:2px;background:linear-gradient(90deg,transparent,${BRAND.gold},transparent);"></div>
              </td>
            </tr>
            <tr>
              <td${dirAttr} style="padding:24px 32px 0;">
                <h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:600;color:${BRAND.ink};">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td${dirAttr} style="padding:0 32px 28px;font-size:15px;line-height:1.7;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;">
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px 26px;border-top:1px solid ${BRAND.sand};text-align:center;background:${BRAND.cream};">
                <p style="margin:0;font-size:12px;line-height:1.6;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;">
                  Bab-AlYemen Bakery &middot; Plaine Verte, Port Louis, Mauritius<br />
                  Freshly baked every day.
                </p>
                ${options.footerNote ? `<p style="margin:10px 0 0;font-size:11px;line-height:1.6;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;">${escapeHtml(options.footerNote)}</p>` : ""}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function paragraph(text: string) {
  return `<p style="margin:0 0 14px;">${escapeHtml(text)}</p>`;
}

function detailRow(label: string, value: string) {
  return `<p style="margin:0 0 6px;font-size:14px;color:${BRAND.muted};">${escapeHtml(label)}: <strong style="color:${BRAND.ink};">${escapeHtml(value)}</strong></p>`;
}

function button(href: string, label: string) {
  return `<p style="margin:22px 0 8px;"><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;background:${BRAND.gold};color:#ffffff;text-decoration:none;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;letter-spacing:0.02em;">${escapeHtml(label)}</a></p>`;
}

function listItems(items: string[]) {
  return `<ul style="margin:0 0 14px;padding-inline-start:20px;">${items
    .map((item) => `<li style="margin:0 0 6px;">${escapeHtml(item)}</li>`)
    .join("")}</ul>`;
}

function codeBox(value: string, label: string) {
  return `<p style="margin:14px 0 0;font-size:12px;color:${BRAND.muted};text-transform:uppercase;letter-spacing:1.5px;">${escapeHtml(label)}</p>
    <p style="margin:6px 0 0;padding:14px 18px;background:${BRAND.cream};border:1px dashed ${BRAND.gold};border-radius:10px;text-align:center;font-size:20px;letter-spacing:3px;font-weight:700;">${escapeHtml(value)}</p>`;
}

function messageFromPayload(payload: Record<string, unknown>) {
  return typeof payload.message === "string" ? payload.message : "";
}

function localeFromPayload(payload: Record<string, unknown>) {
  const locale = typeof payload.locale === "string" ? payload.locale : "en";
  return ["en", "fr", "ar"].includes(locale) ? locale : "en";
}

type WelcomeCopy = {
  title: string;
  hi: (name: string) => string;
  intro: string;
  bullets: string[];
  codeLabel: string;
  cta: string;
  note: string;
};

const WELCOME_COPY: Record<"en" | "fr" | "ar", WelcomeCopy> = {
  en: {
    title: "Welcome to the Bab-AlYemen family",
    hi: (name: string) => `Hi ${name},`,
    intro:
      "Your loyalty account is ready. Every visit earns you a stamp — collect ten and your next classic bakery bread is on us.",
    bullets: [
      "Points on every order, online or at the counter",
      "Show your personal QR at the counter to collect stamps",
      "Birthday treats and member-only offers",
    ],
    codeLabel: "Your welcome reward code",
    cta: "Open my loyalty portal",
    note: "You are receiving this email because you created a Bab-AlYemen loyalty account.",
  },
  fr: {
    title: "Bienvenue dans la famille Bab-AlYemen",
    hi: (name: string) => `Bonjour ${name},`,
    intro:
      "Votre compte de fidélité est prêt. Chaque visite vous rapporte un tampon — dix tampons et votre prochain pain frais est offert.",
    bullets: [
      "Des points à chaque commande, en ligne ou au comptoir",
      "Présentez votre QR personnel au comptoir pour collecter vos tampons",
      "Offres d'anniversaire et avantages réservés aux membres",
    ],
    codeLabel: "Votre code de bienvenue",
    cta: "Ouvrir mon espace fidélité",
    note: "Vous recevez cet e-mail car vous avez créé un compte de fidélité Bab-AlYemen.",
  },
  ar: {
    title: "مرحباً بك في عائلة باب اليمن",
    hi: (name: string) => `مرحباً ${name}،`,
    intro: "حساب الولاء الخاص بك جاهز. كل زيارة تمنحك ختمًا — اجمع عشرة واحصل على خبزنا الطازج مجانًا.",
    bullets: [
      "نقاط مع كل طلب، عبر الإنترنت أو في المتجر",
      "أظهر رمز QR الخاص بك عند الكاشير لجمع الأختام",
      "عروض عيد الميلاد وامتيازات الأعضاء",
    ],
    codeLabel: "رمز مكافأة الترحيب",
    cta: "افتح بوابة الولاء",
    note: "تلقيت هذا البريد لأنك أنشأت حساب ولاء في باب اليمن.",
  },
};

const ROLE_LABELS: Record<string, string> = {
  OWNER: "Owner / Manager",
  CHEF: "Kitchen (Chef)",
  STAFF: "Front-of-house staff",
};

export function notificationEmail(event: string, payload: Record<string, unknown>) {
  const message = messageFromPayload(payload);
  const base = publicBaseUrl();
  const locale = localeFromPayload(payload);

  if (event === "account.welcome") {
    const copy = WELCOME_COPY[locale as keyof typeof WELCOME_COPY];
    const name = String(payload.name ?? "").trim();
    const firstName = name.split(" ")[0] || "friend";
    const rewardCode = typeof payload.rewardCode === "string" ? payload.rewardCode : "";
    const portalUrl = `${base}/${locale}/portal`;
    return {
      subject: locale === "fr" ? `Bienvenue chez Bab-AlYemen, ${firstName}` : locale === "ar" ? `مرحباً بك في باب اليمن، ${firstName}` : `Welcome to Bab-AlYemen, ${firstName}`,
      text: [
        copy.hi(firstName),
        copy.intro,
        ...copy.bullets.map((item) => `- ${item}`),
        rewardCode ? `${copy.codeLabel}: ${rewardCode}` : "",
        `${copy.cta}: ${portalUrl}`,
      ]
        .filter(Boolean)
        .join("\n"),
      html: emailShell(
        copy.title,
        `${paragraph(copy.hi(firstName))}
         ${paragraph(copy.intro)}
         ${listItems(copy.bullets)}
         ${rewardCode ? codeBox(rewardCode, copy.codeLabel) : ""}
         ${button(portalUrl, copy.cta)}`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: copy.note },
      ),
    };
  }

  if (event === "staff.welcome") {
    const name = String(payload.name ?? "").trim();
    const firstName = name.split(" ")[0] || "there";
    const role = ROLE_LABELS[String(payload.role ?? "")] ?? "Staff";
    const branchName = typeof payload.branchName === "string" && payload.branchName ? payload.branchName : "All branches";
    const loginUrl = `${base}/staff/login`;
    return {
      subject: "Your Bab-AlYemen staff account is ready",
      text: [
        `Welcome to the team, ${firstName}.`,
        `The owner created a ${role} account for you (${branchName}).`,
        `Sign in here: ${loginUrl}`,
        "For security, your password is set by the owner and is never sent by email. Ask the owner to reset it if you cannot sign in.",
      ].join("\n"),
      html: emailShell(
        "Your staff account is ready",
        `${paragraph(`Welcome to the team, ${firstName}.`)}
         ${paragraph(`The owner created a ${role} account for you.`)}
         ${detailRow("Branch", branchName)}
         ${button(loginUrl, "Sign in to the staff portal")}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">For security, your password is set by the owner and is never sent by email. Ask the owner to reset it if you cannot sign in.</p>`,
        { footerNote: "This account email was sent automatically by the Bab-AlYemen staff portal." },
      ),
    };
  }

  if (event === "order.confirmation") {
    const orderNo = String(payload.orderNo ?? "");
    const total = Number(payload.total ?? 0);
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const firstName =
      (typeof payload.firstName === "string" ? payload.firstName.trim() : "") || name.split(" ")[0] || "";
    const greeting = firstName ? `Hi ${firstName},` : "Hello,";
    const channelRaw = String(payload.channel ?? "");
    const channelLabel =
      channelRaw === "DELIVERY" ? "Delivery" : channelRaw === "POS" ? "In-store" : channelRaw === "PICKUP" ? "Pickup" : "";
    const items = Array.isArray(payload.items)
      ? payload.items
          .filter((item): item is { name: string; quantity: number } => {
            return Boolean(item) && typeof item === "object" && typeof (item as { name?: unknown }).name === "string";
          })
          .slice(0, 20)
          .map((item) => `${Math.max(1, Math.trunc(Number(item.quantity) || 1))} × ${item.name}`)
      : [];
    const scheduledRaw = typeof payload.scheduledFor === "string" ? new Date(payload.scheduledFor) : null;
    const scheduledLabel =
      scheduledRaw && !Number.isNaN(scheduledRaw.getTime())
        ? new Intl.DateTimeFormat("en-GB", {
            timeZone: "Indian/Mauritius",
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }).format(scheduledRaw)
        : "";
    const trackPath =
      typeof payload.trackPath === "string" && payload.trackPath.startsWith("/")
        ? payload.trackPath
        : `/${locale}/portal/orders`;
    const trackUrl = `${base}${trackPath}`;
    const thanks = "Thank you for shopping with us! Your order is confirmed and our team is preparing it fresh.";
    const subject = `Thank you for shopping with us — Order ${orderNo} confirmed`;
    const text = [
      greeting,
      thanks,
      `Order number: ${orderNo}`,
      `Total: Rs ${total.toFixed(0)}`,
      channelLabel ? `Fulfilment: ${channelLabel}` : "",
      scheduledLabel ? `Scheduled for: ${scheduledLabel}` : "",
      ...items.map((item) => `- ${item}`),
      payload.stampsBalance != null ? `Stamp card balance: ${payload.stampsBalance}` : "",
      payload.pointsBalance != null ? `Points balance: ${payload.pointsBalance}` : "",
      `Track your order: ${trackUrl}`,
    ]
      .filter(Boolean)
      .join("\n");
    return {
      subject,
      text,
      html: emailShell(
        "Thank you for shopping with us",
        `${paragraph(greeting)}
         ${paragraph(thanks)}
         ${detailRow("Order number", orderNo)}
         ${detailRow("Total", `Rs ${total.toFixed(0)}`)}
         ${channelLabel ? detailRow("Fulfilment", channelLabel) : ""}
         ${scheduledLabel ? detailRow("Scheduled for", scheduledLabel) : ""}
         ${items.length ? `<p style="margin:18px 0 6px;font-size:12px;color:${BRAND.muted};text-transform:uppercase;letter-spacing:1.5px;">Your order</p>${listItems(items)}` : ""}
         ${payload.stampsBalance != null ? detailRow("Stamp card balance", String(payload.stampsBalance)) : ""}
         ${payload.pointsBalance != null ? detailRow("Points balance", String(payload.pointsBalance)) : ""}
         ${button(trackUrl, "Track my order")}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">Show your loyalty QR at the counter on your next visit to collect your stamps.</p>`,
      ),
    };
  }

  if (event === "loyalty.reward_earned") {
    const rewardCode = typeof payload.rewardCode === "string" ? payload.rewardCode : "";
    const rewardsUrl = `${base}/${locale}/portal/rewards`;
    return {
      subject: "Your loyalty reward is ready — Bab-AlYemen",
      text: [
        message || "A reward is waiting in your Bab-AlYemen account.",
        rewardCode ? `Reward code: ${rewardCode}` : "",
        `View rewards: ${rewardsUrl}`,
      ]
        .filter(Boolean)
        .join("\n"),
      html: emailShell(
        "A reward is waiting for you",
        `${paragraph(message || "Your loyalty reward is now available in your Bab-AlYemen account.")}
         ${rewardCode ? codeBox(rewardCode, "Reward code") : ""}
         ${button(rewardsUrl, "View my rewards")}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">Show this code at the counter when you next visit us.</p>`,
      ),
    };
  }

  if (event === "loyalty.expiry_reminder") {
    const rewards = Number(payload.rewardCount ?? 0);
    const points = Number(payload.points ?? 0);
    const expiresAt = typeof payload.expiresAt === "string" ? new Date(payload.expiresAt) : null;
    const expiry = expiresAt && !Number.isNaN(expiresAt.getTime())
      ? new Intl.DateTimeFormat("en-GB", { timeZone: "Indian/Mauritius", day: "numeric", month: "long", year: "numeric" }).format(expiresAt)
      : "soon";
    const rewardsUrl = `${base}/${locale}/portal/rewards`;
    return {
      subject: "Your Bab-AlYemen rewards are expiring",
      text: [
        `You have ${rewards} reward(s) and ${points} points expiring on ${expiry}.`,
        `Visit us or check your portal: ${rewardsUrl}`,
      ].join("\n"),
      html: emailShell(
        "Your rewards are expiring",
        `${paragraph(`You still have ${rewards} reward${rewards === 1 ? "" : "s"}${points ? ` and ${points} points` : ""} waiting in your loyalty account.`)}
         ${detailRow("Expires", expiry)}
         ${button(rewardsUrl, "Use my rewards")}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">Visit Bab-AlYemen before the expiry date so nothing goes to waste.</p>`,
      ),
    };
  }

  if (event === "campaign.send") {
    const name = typeof payload.name === "string" && payload.name.trim() ? payload.name.trim() : "News from Bab-AlYemen";
    const body = typeof payload.message === "string" ? payload.message : "";
    const bodyHtml = body.split(/\n{2,}/).map(paragraph).join("");
    return {
      subject: name,
      text: `${body}\n\nOrder online: ${base}/${locale}/menu\n\nYou are receiving this because you opted in to Bab-AlYemen offers.`,
      html: emailShell(
        name,
        `${bodyHtml}${button(`${base}/${locale}/menu`, "Order online")}`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: "You are receiving this email because you opted in to Bab-AlYemen offers. Reply to this email to unsubscribe." },
      ),
    };
  }

  const subject = "A message from Bab-AlYemen";
  return {
    subject,
    text: message || event,
    html: emailShell(subject, paragraph(message || event)),
  };
}
