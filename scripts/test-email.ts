import fs from "fs";
import path from "path";

// Lightweight .env / .env.local loader (no extra dependency required)
function loadEnvFile(filename: string) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

import { sendEmail } from "../lib/email";

async function run() {
  const recipient = process.argv[2];
  if (!recipient) {
    console.error(
      "Error: Please provide a recipient email address.\nUsage: npx tsx scripts/test-email.ts <recipient-email>"
    );
    process.exit(1);
  }

  console.log(`Attempting to send test email to ${recipient}...`);
  const result = await sendEmail({
    to: recipient,
    subject: "GreenGray Guest House — SMTP Test Email",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #E2E6E2; border-radius: 8px;">
        <h2 style="color: #24332F;">SMTP Test Successful!</h2>
        <p>This email confirms that your Gmail SMTP configuration for GreenGray Guest House is working properly.</p>
        <ul>
          <li><strong>Host:</strong> ${process.env.SMTP_HOST || "smtp.gmail.com"}</li>
          <li><strong>Port:</strong> ${process.env.SMTP_PORT || "465"}</li>
          <li><strong>Secure:</strong> ${process.env.SMTP_SECURE || "true"}</li>
          <li><strong>User:</strong> ${process.env.SMTP_USER || "Not set"}</li>
        </ul>
        <p>Sent at: ${new Date().toString()}</p>
      </div>
    `,
  });

  if (result.success) {
    console.log(
      result.simulated
        ? "\nSIMULATED: SMTP credentials are still placeholders. Update .env/.env.local to send live emails."
        : `\nSUCCESS! Test email sent (Message ID: ${result.messageId}).`
    );
  } else {
    console.error("\nFAILED to send test email:", result.error);
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
