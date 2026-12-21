import { emailConfigured, emailSenderAddress, notificationEmail, sendEmail, verifyEmailConnection } from "../lib/providers/email";

async function main() {
  if (!emailConfigured()) {
    console.error("GMAIL_USER / GMAIL_APP_PASSWORD missing. Add them to .env (see .env.example) and run again.");
    process.exitCode = 1;
    return;
  }

  const to = process.argv[2]?.trim() || emailSenderAddress();
  console.log(`Verifying SMTP login for ${emailSenderAddress()} ...`);
  await verifyEmailConnection();
  console.log("SMTP login OK.");

  const content = notificationEmail("account.welcome", {
    name: "Test Customer",
    locale: "en",
    rewardCode: "SBA-W-TEST01",
  });

  const { messageId } = await sendEmail({ to, ...content });
  console.log(`Test email sent to ${to}`);
  console.log(`Message ID: ${messageId}`);
}

main().catch((err) => {
  console.error("Email test failed:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
