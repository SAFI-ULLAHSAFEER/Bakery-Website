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
  const name = process.env.EMAIL_FROM_NAME?.trim() || "LAAM Shawarma & Falafel";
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
  cream: "#F4ECE0",
  sand: "#D8C0A0",
  gold: "#a98657",
  navy: "#1A2948",
  ink: "#1A2948",
  muted: "#7a8fa6",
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
              <td style="padding:26px 32px 4px;text-align:center;background:${BRAND.navy};">
                <img src="${publicBaseUrl()}/brand/logo/laam-logo.jpg" width="56" height="56" alt="LAAM" style="display:inline-block;border-radius:50%;border:2px solid ${BRAND.sand};outline:none;text-decoration:none;" />
                <p style="margin:10px 0 0;font-size:22px;letter-spacing:5px;text-transform:uppercase;color:${BRAND.sand};font-family:Arial,Helvetica,sans-serif;font-weight:900;">LAAM</p>
                <p style="margin:4px 0 20px;font-size:9px;letter-spacing:3px;text-transform:uppercase;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;">Shawarma &middot; Falafel &middot; Plaine Verte</p>
                <div style="height:2px;background:linear-gradient(90deg,transparent,${BRAND.sand},transparent);"></div>
              </td>
            </tr>
            <tr>
              <td${dirAttr} style="padding:24px 32px 0;background:#ffffff;">
                <h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:600;color:${BRAND.ink};">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td${dirAttr} style="padding:0 32px 28px;background:#ffffff;font-size:15px;line-height:1.7;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;">
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px 26px;border-top:1px solid ${BRAND.sand};text-align:center;background:${BRAND.navy};">
                <p style="margin:0;font-size:12px;line-height:1.6;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;">
                  LAAM Shawarma &amp; Falafel &middot; Plaine Verte, Port Louis, Mauritius<br />
                  Made fresh every day.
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
    title: "Welcome to the LAAM family",
    hi: (name: string) => `Hi ${name},`,
    intro:
      "Your loyalty account is ready. Every visit earns you a stamp — collect ten and your next classic wrap is on us.",
    bullets: [
      "Points on every order, online or at the counter",
      "Show your personal QR at the counter to collect stamps",
      "Birthday treats and member-only offers",
    ],
    codeLabel: "Your welcome reward code",
    cta: "Open my loyalty portal",
    note: "You are receiving this email because you created a LAAM loyalty account.",
  },
  fr: {
    title: "Bienvenue dans la famille LAAM",
    hi: (name: string) => `Bonjour ${name},`,
    intro:
      "Votre compte de fidélité est prêt. Chaque visite vous rapporte un tampon — dix tampons et votre prochain wrap est offert.",
    bullets: [
      "Des points à chaque commande, en ligne ou au comptoir",
      "Présentez votre QR personnel au comptoir pour collecter vos tampons",
      "Offres d'anniversaire et avantages réservés aux membres",
    ],
    codeLabel: "Votre code de bienvenue",
    cta: "Ouvrir mon espace fidélité",
    note: "Vous recevez cet e-mail car vous avez créé un compte de fidélité LAAM.",
  },
  ar: {
    title: "مرحباً بك في عائلة لام",
    hi: (name: string) => `مرحباً ${name}،`,
    intro: "حساب الولاء الخاص بك جاهز. كل زيارة تمنحك ختمًا — اجمع عشرة واحصل على شاورماك الطازج مجانًا.",
    bullets: [
      "نقاط مع كل طلب، عبر الإنترنت أو في المتجر",
      "أظهر رمز QR الخاص بك عند الكاشير لجمع الأختام",
      "عروض عيد الميلاد وامتيازات الأعضاء",
    ],
    codeLabel: "رمز مكافأة الترحيب",
    cta: "افتح بوابة الولاء",
    note: "تلقيت هذا البريد لأنك أنشأت حساب ولاء في لام.",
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
      subject: locale === "fr" ? `Bienvenue chez LAAM, ${firstName}` : locale === "ar" ? `مرحباً بك في لام، ${firstName}` : `Welcome to LAAM, ${firstName}`,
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

  if (event === "account.password_reset") {
    const name = String(payload.name ?? "").trim();
    const firstName = name.split(" ")[0] || (locale === "fr" ? "ami" : locale === "ar" ? "صديقنا" : "friend");
    const resetUrl = typeof payload.resetUrl === "string" && payload.resetUrl ? payload.resetUrl : `${base}/${locale}/forgot-password`;
    const copy = {
      en: {
        subject: "Reset your LAAM password",
        title: "Reset your password",
        hi: `Hi ${firstName},`,
        intro: "We received a request to reset the password for your LAAM loyalty account. Tap the button below to choose a new password. This link is valid for 30 minutes and can only be used once.",
        cta: "Reset my password",
        note: "If you did not request a password reset, you can safely ignore this email — your password will stay the same.",
      },
      fr: {
        subject: "Réinitialisez votre mot de passe LAAM",
        title: "Réinitialiser votre mot de passe",
        hi: `Bonjour ${firstName},`,
        intro: "Nous avons reçu une demande de réinitialisation du mot de passe de votre compte fidélité LAAM. Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe. Ce lien est valable 30 minutes et ne peut être utilisé qu'une seule fois.",
        cta: "Réinitialiser mon mot de passe",
        note: "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail — votre mot de passe restera inchangé.",
      },
      ar: {
        subject: "إعادة تعيين كلمة المرور لحسابك في لام",
        title: "إعادة تعيين كلمة المرور",
        hi: `مرحباً ${firstName}،`,
        intro: "تلقينا طلبًا لإعادة تعيين كلمة المرور لحساب الولاء الخاص بك في لام. اضغط على الزر أدناه لاختيار كلمة مرور جديدة. الرابط صالح لمدة ٣٠ دقيقة ويمكن استخدامه مرة واحدة فقط.",
        cta: "إعادة تعيين كلمة المرور",
        note: "إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذا البريد — ستبقى كلمة المرور كما هي.",
      },
    }[locale as "en" | "fr" | "ar"];
    return {
      subject: copy.subject,
      text: [copy.hi, copy.intro, `${copy.cta}: ${resetUrl}`, copy.note].join("\n"),
      html: emailShell(
        copy.title,
        `${paragraph(copy.hi)}
         ${paragraph(copy.intro)}
         ${button(resetUrl, copy.cta)}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">${escapeHtml(copy.note)}</p>`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: "This email was sent automatically from the LAAM website." },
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
      subject: "Your LAAM staff account is ready",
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
        { footerNote: "This account email was sent automatically by the LAAM staff portal." },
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
    const thanks = "Thank you for ordering with LAAM! Your order is confirmed and our team is preparing it fresh.";
    const subject = `Your LAAM order ${orderNo} is confirmed`;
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
        "Order confirmed — thank you!",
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

  if (event === "order.ready" || event === "order.collected") {
    const ready = event === "order.ready";
    const orderNo = String(payload.orderNo ?? "");
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const firstName =
      (typeof payload.firstName === "string" ? payload.firstName.trim() : "") || name.split(" ")[0] || "";
    const items = Array.isArray(payload.items)
      ? payload.items
          .filter((item): item is { name: string; quantity: number } => {
            return Boolean(item) && typeof item === "object" && typeof (item as { name?: unknown }).name === "string";
          })
          .slice(0, 20)
          .map((item) => `${Math.max(1, Math.trunc(Number(item.quantity) || 1))} × ${item.name}`)
      : [];
    const trackPath =
      typeof payload.trackPath === "string" && payload.trackPath.startsWith("/")
        ? payload.trackPath
        : `/${locale}/portal/orders`;
    const trackUrl = `${base}${trackPath}`;
    const ctaUrl = ready ? trackUrl : `${base}/${locale}/menu`;
    const copy = ready
      ? {
          en: {
            subject: `Your LAAM order ${orderNo} is ready`,
            title: "Your order is ready!",
            hi: firstName ? `Hi ${firstName},` : "Hello,",
            intro: "Good news — your LAAM order is freshly prepared and ready for pickup at the counter. Please show your order number when collecting.",
            cta: "Track my order",
            note: "Please collect your order while it is hot and fresh.",
          },
          fr: {
            subject: `Votre commande LAAM ${orderNo} est prête`,
            title: "Votre commande est prête !",
            hi: firstName ? `Bonjour ${firstName},` : "Bonjour,",
            intro: "Bonne nouvelle — votre commande LAAM est fraîchement préparée et prête à être récupérée au comptoir. Merci de présenter votre numéro de commande au comptoir.",
            cta: "Suivre ma commande",
            note: "Merci de récupérer votre commande pendant qu'elle est encore chaude et fraîche.",
          },
          ar: {
            subject: `طلبك من لام ${orderNo} جاهز`,
            title: "طلبك جاهز!",
            hi: firstName ? `مرحباً ${firstName}،` : "مرحباً،",
            intro: "خبر سار — طلبك من لام جاهز طازجاً للاستلام من الكاشير. يُرجى إظهار رقم الطلب عند الاستلام.",
            cta: "تتبّع طلبي",
            note: "يُرجى استلام طلبك وهو ساخن وطازج.",
          },
        }
      : {
          en: {
            subject: `Thank you for collecting your LAAM order ${orderNo}`,
            title: "Thank you for your order!",
            hi: firstName ? `Hi ${firstName},` : "Hello,",
            intro: "Thank you for collecting your LAAM order. We hope you enjoyed every bite — we would love to serve you again soon!",
            cta: "Order again",
            note: "We look forward to welcoming you back to LAAM.",
          },
          fr: {
            subject: `Merci d'avoir récupéré votre commande LAAM ${orderNo}`,
            title: "Merci pour votre commande !",
            hi: firstName ? `Bonjour ${firstName},` : "Bonjour,",
            intro: "Merci d'avoir récupéré votre commande LAAM. Nous espérons que vous vous êtes régalé — au plaisir de vous servir à nouveau très bientôt !",
            cta: "Commander à nouveau",
            note: "Au plaisir de vous accueillir à nouveau chez LAAM.",
          },
          ar: {
            subject: `شكراً لاستلام طلبك من لام ${orderNo}`,
            title: "شكراً لطلبك!",
            hi: firstName ? `مرحباً ${firstName}،` : "مرحباً،",
            intro: "شكراً لاستلام طلبك من لام. نتمنى أنك استمتعت بكل لقمة — يسعدنا أن نخدمك مرة أخرى قريباً!",
            cta: "اطلب مرة أخرى",
            note: "نتطلع إلى الترحيب بك مجدداً في لام.",
          },
        };
    const c = copy[locale as "en" | "fr" | "ar"];
    const itemsHtml = items.length
      ? `<p style="margin:18px 0 6px;font-size:12px;color:${BRAND.muted};text-transform:uppercase;letter-spacing:1.5px;">${ready ? "Your order" : "Order summary"}</p>${listItems(items)}`
      : "";
    return {
      subject: c.subject,
      text: [
        c.hi,
        c.intro,
        `Order number: ${orderNo}`,
        ...items.map((item) => `- ${item}`),
        `${c.cta}: ${ctaUrl}`,
        c.note,
      ]
        .filter(Boolean)
        .join("\n"),
      html: emailShell(
        c.title,
        `${paragraph(c.hi)}
         ${paragraph(c.intro)}
         ${detailRow("Order number", orderNo)}
         ${itemsHtml}
         ${button(ctaUrl, c.cta)}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">${escapeHtml(c.note)}</p>`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: ready ? "This email was sent automatically from the LAAM website." : "Thank you for choosing LAAM Shawarma & Falafel." },
      ),
    };
  }

  if (event === "loyalty.reward_earned") {
    const rewardCode = typeof payload.rewardCode === "string" ? payload.rewardCode : "";
    const rewardsUrl = `${base}/${locale}/portal/rewards`;
    return {
      subject: "Your LAAM loyalty reward is ready",
      text: [
        message || "A reward is waiting in your LAAM account.",
        rewardCode ? `Reward code: ${rewardCode}` : "",
        `View rewards: ${rewardsUrl}`,
      ]
        .filter(Boolean)
        .join("\n"),
      html: emailShell(
        "A reward is waiting for you",
        `${paragraph(message || "Your loyalty reward is now available in your LAAM account.")}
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
      subject: "Your LAAM rewards are expiring",
      text: [
        `You have ${rewards} reward(s) and ${points} points expiring on ${expiry}.`,
        `Visit us or check your portal: ${rewardsUrl}`,
      ].join("\n"),
      html: emailShell(
        "Your rewards are expiring",
        `${paragraph(`You still have ${rewards} reward${rewards === 1 ? "" : "s"}${points ? ` and ${points} points` : ""} waiting in your loyalty account.`)}
         ${detailRow("Expires", expiry)}
         ${button(rewardsUrl, "Use my rewards")}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">Visit LAAM before the expiry date so nothing goes to waste.</p>`,
      ),
    };
  }

  if (event === "loyalty.stamps_halfway") {
    const firstName = String(payload.firstName ?? payload.name ?? "").split(" ")[0] || (locale === "fr" ? "ami" : locale === "ar" ? "صديقنا" : "friend");
    const stampsBalance = Number(payload.stampsBalance ?? 0);
    const stampsNeeded = Number(payload.stampsNeeded ?? 0);
    const stampsRequired = Number(payload.stampsRequired ?? 10);
    const portalUrl = `${base}/${locale}/portal`;
    const copy = {
      en: {
        subject: `You're halfway there, ${firstName}!`,
        title: "Halfway to your free reward",
        hi: `Hi ${firstName},`,
        intro: `You now have ${stampsBalance} stamps — just ${stampsNeeded} more stamps needed to complete your stamp card and unlock your free reward.`,
        cta: "See my stamp card",
        note: "Keep collecting — every visit brings you one stamp closer.",
      },
      fr: {
        subject: `Vous êtes à mi-chemin, ${firstName} !`,
        title: "À mi-chemin de votre récompense",
        hi: `Bonjour ${firstName},`,
        intro: `Vous avez maintenant ${stampsBalance} tampons — encore ${stampsNeeded} tampons pour compléter votre carte et débloquer votre récompense offerte.`,
        cta: "Voir ma carte de fidélité",
        note: "Continuez à collectionner — chaque visite vous rapproche d'un tampon.",
      },
      ar: {
        subject: `أنت في منتصف الطريق، ${firstName}!`,
        title: "في منتصف الطريق إلى مكافأتك",
        hi: `مرحباً ${firstName}،`,
        intro: `لديك الآن ${stampsBalance} أختام — باقي ${stampsNeeded} أختام فقط لإكمال بطاقتك والحصول على مكافأتك المجانية.`,
        cta: "عرض بطاقة الولاء",
        note: "واصل الجمع — كل زيارة تقربك ختمًا واحدًا.",
      },
    }[locale as "en" | "fr" | "ar"];
    return {
      subject: copy.subject,
      text: [copy.hi, copy.intro, `${copy.cta}: ${portalUrl}`, copy.note].join("\n"),
      html: emailShell(
        copy.title,
        `${paragraph(copy.hi)}
         ${paragraph(copy.intro)}
         ${detailRow("Stamps", `${stampsBalance} / ${stampsRequired}`)}
         ${button(portalUrl, copy.cta)}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">${escapeHtml(copy.note)}</p>`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: "This email was sent automatically from the LAAM website." },
      ),
    };
  }

  if (event === "loyalty.birthday") {
    const firstName = String(payload.firstName ?? payload.name ?? "").split(" ")[0] || (locale === "fr" ? "ami" : locale === "ar" ? "صديقنا" : "friend");
    const rewardCode = typeof payload.rewardCode === "string" ? payload.rewardCode : "";
    const stampsBalance = Number(payload.stampsBalance ?? 0);
    const stampsNeeded = Number(payload.stampsNeeded ?? 0);
    const stampsRequired = Number(payload.stampsRequired ?? 10);
    const portalUrl = `${base}/${locale}/portal`;
    const copy = {
      en: {
        subject: `Happy birthday, ${firstName} — join us for a treat!`,
        title: "Join us for your birthday",
        hi: `Happy birthday, ${firstName}!`,
        intro: `Come celebrate with us — your birthday treat is ready${rewardCode ? ` with code ${rewardCode}` : ""}. You have ${stampsBalance}/${stampsRequired} stamps, just ${stampsNeeded} more to complete your stamp card and enjoy even more benefits.`,
        cta: "Open my birthday treat",
        note: "Your birthday reward is valid for a limited time — we would love to see you.",
      },
      fr: {
        subject: `Joyeux anniversaire, ${firstName} — venez célébrer !`,
        title: "Célébrez votre anniversaire chez nous",
        hi: `Joyeux anniversaire, ${firstName} !`,
        intro: `Venez célébrer avec nous — votre cadeau d'anniversaire est prêt${rewardCode ? ` avec le code ${rewardCode}` : ""}. Vous avez ${stampsBalance}/${stampsRequired} tampons, encore ${stampsNeeded} pour compléter votre carte et profiter de plus d'avantages.`,
        cta: "Ouvrir mon cadeau d'anniversaire",
        note: "Votre cadeau d'anniversaire est valable pour une durée limitée — au plaisir de vous voir.",
      },
      ar: {
        subject: `عيد ميلاد سعيد، ${firstName} — شاركنا الاحتفال!`,
        title: "احتفل معنا بعيد ميلادك",
        hi: `عيد ميلاد سعيد، ${firstName}!`,
        intro: `تعال واحتفل معنا — هدية عيد ميلادك جاهزة${rewardCode ? ` بالرمز ${rewardCode}` : ""}. لديك ${stampsBalance}/${stampsRequired} أختام، باقي ${stampsNeeded} فقط لإكمال بطاقتك والاستمتاع بمزايا أكثر.`,
        cta: "افتح هدية عيد ميلادي",
        note: "هدية عيد ميلادك صالحة لفترة محدودة — نتشرف بزيارتك.",
      },
    }[locale as "en" | "fr" | "ar"];
    return {
      subject: copy.subject,
      text: [copy.hi, copy.intro, `${copy.cta}: ${portalUrl}`, copy.note].join("\n"),
      html: emailShell(
        copy.title,
        `${paragraph(copy.hi)}
         ${paragraph(copy.intro)}
         ${rewardCode ? codeBox(rewardCode, "Birthday treat code") : ""}
         ${detailRow("Stamp card", `${stampsBalance} / ${stampsRequired}`)}
         ${button(portalUrl, copy.cta)}
         <p style="margin:16px 0 0;font-size:13px;color:${BRAND.muted};">${escapeHtml(copy.note)}</p>`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: "This email was sent automatically from the LAAM website." },
      ),
    };
  }

  if (event === "campaign.send") {
    const name = typeof payload.name === "string" && payload.name.trim() ? payload.name.trim() : "News from LAAM";
    const body = typeof payload.message === "string" ? payload.message : "";
    const bodyHtml = body.split(/\n{2,}/).map(paragraph).join("");
    return {
      subject: name,
      text: `${body}\n\nOrder online: ${base}/${locale}/menu\n\nYou are receiving this because you have a LAAM account. Reply to this email to unsubscribe.`,
      html: emailShell(
        name,
        `${bodyHtml}${button(`${base}/${locale}/menu`, "Order online")}`,
        { dir: locale === "ar" ? "rtl" : undefined, footerNote: "You are receiving this email because you have a LAAM account. Reply to this email to unsubscribe." },
      ),
    };
  }

  const subject = "A message from LAAM";
  return {
    subject,
    text: message || event,
    html: emailShell(subject, paragraph(message || event)),
  };
}
