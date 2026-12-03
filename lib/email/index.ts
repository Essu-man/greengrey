import nodemailer from "nodemailer";

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  simulated?: boolean;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const PLACEHOLDER_PASSWORDS = new Set([
  "app-password-placeholder",
  "your-app-password",
  "your_gmail_app_password",
]);

export function isSmtpConfigured(): boolean {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim();
  if (!user || !pass) return false;
  if (PLACEHOLDER_PASSWORDS.has(pass)) return false;
  return true;
}

type SmtpTransporter = ReturnType<typeof nodemailer.createTransport>;

let cachedTransporter: SmtpTransporter | null = null;
let cachedKey = "";

function getTransporter(): SmtpTransporter {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE !== "false" : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim();

  if (!user || !pass) {
    throw new Error("SMTP credentials (SMTP_USER and SMTP_PASSWORD) are not configured");
  }

  const key = `${host}:${port}:${secure}:${user}`;
  if (cachedTransporter && cachedKey === key) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
  cachedKey = key;

  return cachedTransporter;
}

function resolveFromAddress(): string {
  if (process.env.SMTP_FROM?.trim()) {
    return process.env.SMTP_FROM.trim();
  }
  const fromEmail = process.env.SMTP_FROM_EMAIL?.trim() || process.env.SMTP_USER?.trim();
  const fromName = process.env.SMTP_FROM_NAME?.trim() || "GreenGray Guest House";
  if (!fromEmail) {
    throw new Error("SMTP_FROM, SMTP_FROM_EMAIL, or SMTP_USER is required to send emails");
  }
  return `"${fromName}" <${fromEmail}>`;
}

function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "***";
  const [local, domain] = email.split("@");
  return `${local.substring(0, 3)}***@${domain}`;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: SendEmailParams): Promise<SendEmailResult> {
  // In local dev without real SMTP credentials, log a simulated send cleanly
  if (!isSmtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      console.error("SMTP Email error: SMTP credentials are not configured in production");
      return {
        success: false,
        error: "SMTP credentials (SMTP_USER and SMTP_PASSWORD) are not configured",
      };
    }

    console.log(`\n=================== [SIMULATED EMAIL LOG] ===================`);
    console.log(`TO: ${maskEmail(to)}`);
    console.log(`SUBJECT: ${subject}`);
    console.log(`CONTENT SUMMARY:\n${stripHtml(html).substring(0, 300)}...`);
    console.log(`=============================================================\n`);
    return { success: true, simulated: true, messageId: `simulated-${Date.now()}` };
  }

  try {
    const client = getTransporter();
    const from = resolveFromAddress();

    console.log("Sending email via SMTP:", {
      to: maskEmail(to),
      subject,
    });

    const info = await client.sendMail({
      from,
      to,
      subject,
      text: text || stripHtml(html),
      html,
    });

    console.log("SMTP email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown SMTP error";
    console.error("SMTP Email error:", message);
    return { success: false, error: message };
  }
}

// Transactional Email HTML Templates Generator
export const emailTemplates = {
  bookingRequestReceived: (data: {
    guestName: string;
    requestNumber: string;
    branchName: string;
    roomType: string;
    checkIn: string;
    checkOut: string;
    totalAmount: string;
    statusUrl?: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREENGRAY GUEST HOUSE</h1>
        <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 13px;">Kumasi &amp; Kwabenya (Accra) • Hospitality &amp; Comfort</p>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #24332F; margin-top: 0;">Booking Request Received</h2>
        <p>Dear <strong>${escapeHtml(data.guestName)}</strong>,</p>
        <p>Thank you for submitting a reservation request with us. Our front desk team at <strong>${escapeHtml(data.branchName)}</strong> is reviewing your request.</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Request Ref:</strong> ${escapeHtml(data.requestNumber)}</p>
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${escapeHtml(data.branchName)}</p>
          <p style="margin: 4px 0;"><strong>Room Category:</strong> ${escapeHtml(data.roomType)}</p>
          <p style="margin: 4px 0;"><strong>Check-in:</strong> ${escapeHtml(data.checkIn)}</p>
          <p style="margin: 4px 0;"><strong>Check-out:</strong> ${escapeHtml(data.checkOut)}</p>
          <p style="margin: 4px 0;"><strong>Estimated Total:</strong> ${escapeHtml(data.totalAmount)}</p>
        </div>
        ${
          data.statusUrl
            ? `<div style="text-align: center; margin: 20px 0;">
                 <a href="${escapeHtml(data.statusUrl)}" style="background: #24332F; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">Track Request Status</a>
               </div>`
            : ""
        }
        <p style="color: #52635D; font-size: 14px;">Note: This is a pending request. Once approved by staff, you will receive payment instructions to confirm your booking.</p>
      </div>
    </div>
  `,

  instantBookingConfirmed: (data: {
    guestName: string;
    bookingNumber: string;
    branchName: string;
    roomName: string;
    checkIn: string;
    checkOut: string;
    totalAmount: string;
    statusUrl: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREENGRAY GUEST HOUSE</h1>
        <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 13px;">Kumasi &amp; Kwabenya (Accra) • Instant Confirmation</p>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <div style="display: inline-block; background: #ebf6f0; color: #236940; padding: 6px 12px; border-radius: 4px; font-weight: bold; font-size: 13px; margin-bottom: 12px;">RESERVATION CONFIRMED</div>
        <h2 style="color: #24332F; margin-top: 0;">Your Room Is Reserved!</h2>
        <p>Dear <strong>${escapeHtml(data.guestName)}</strong>,</p>
        <p>Great news — your reservation at <strong>${escapeHtml(data.branchName)}</strong> is instantly confirmed. We look forward to welcoming you!</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Booking Ref:</strong> ${escapeHtml(data.bookingNumber)}</p>
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${escapeHtml(data.branchName)}</p>
          <p style="margin: 4px 0;"><strong>Assigned Room:</strong> ${escapeHtml(data.roomName)}</p>
          <p style="margin: 4px 0;"><strong>Check-in:</strong> ${escapeHtml(data.checkIn)}</p>
          <p style="margin: 4px 0;"><strong>Check-out:</strong> ${escapeHtml(data.checkOut)}</p>
          <p style="margin: 4px 0;"><strong>Total Amount:</strong> <span style="font-size: 16px; color: #24332F; font-weight: bold;">${escapeHtml(data.totalAmount)}</span></p>
        </div>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${escapeHtml(data.statusUrl)}" style="background: #B79A68; color: #1c1917; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; display: inline-block;">View Booking &amp; Pay Online</a>
        </div>
        <p style="color: #52635D; font-size: 13px;">You may pay online via the link above or settle via Mobile Money, card, or cash upon arrival at reception.</p>
      </div>
    </div>
  `,

  staffNewBookingAlert: (data: {
    requestNumber: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    branchName: string;
    roomType: string;
    checkIn: string;
    checkOut: string;
    totalAmount: string;
    dashboardUrl: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 18px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 20px; letter-spacing: 1px;">NEW BOOKING REQUEST ALERT</h1>
        <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 13px;">${escapeHtml(data.branchName)}</p>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <p>A new online reservation request requires staff review:</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Ref:</strong> ${escapeHtml(data.requestNumber)}</p>
          <p style="margin: 4px 0;"><strong>Guest:</strong> ${escapeHtml(data.guestName)} (${escapeHtml(data.guestEmail)} / ${escapeHtml(data.guestPhone)})</p>
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${escapeHtml(data.branchName)}</p>
          <p style="margin: 4px 0;"><strong>Category:</strong> ${escapeHtml(data.roomType)}</p>
          <p style="margin: 4px 0;"><strong>Dates:</strong> ${escapeHtml(data.checkIn)} to ${escapeHtml(data.checkOut)}</p>
          <p style="margin: 4px 0;"><strong>Estimated Total:</strong> ${escapeHtml(data.totalAmount)}</p>
        </div>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${escapeHtml(data.dashboardUrl)}" style="background: #B79A68; color: #1c1917; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">Review in Staff Dashboard</a>
        </div>
      </div>
    </div>
  `,

  bookingApproved: (data: {
    guestName: string;
    requestNumber: string;
    branchName: string;
    roomName: string;
    checkIn: string;
    checkOut: string;
    totalAmount: string;
    paymentUrl: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREENGRAY GUEST HOUSE</h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <div style="display: inline-block; background: #ebf6f0; color: #236940; padding: 6px 12px; border-radius: 4px; font-weight: bold; font-size: 13px; margin-bottom: 12px;">REQUEST APPROVED</div>
        <h2 style="color: #24332F; margin-top: 0;">Complete Payment to Confirm</h2>
        <p>Hello <strong>${escapeHtml(data.guestName)}</strong>,</p>
        <p>Great news! Your booking request <strong>${escapeHtml(data.requestNumber)}</strong> has been approved by our staff.</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${escapeHtml(data.branchName)}</p>
          <p style="margin: 4px 0;"><strong>Assigned Room:</strong> ${escapeHtml(data.roomName)}</p>
          <p style="margin: 4px 0;"><strong>Dates:</strong> ${escapeHtml(data.checkIn)} to ${escapeHtml(data.checkOut)}</p>
          <p style="margin: 4px 0;"><strong>Total Due:</strong> <span style="font-size: 18px; color: #24332F; font-weight: bold;">${escapeHtml(data.totalAmount)}</span></p>
        </div>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${escapeHtml(data.paymentUrl)}" style="background: #B79A68; color: #1c1917; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; display: inline-block;">Complete Payment</a>
        </div>
        <p style="font-size: 13px; color: #6A7771; text-align: center;">Please complete payment within 24 hours to secure your room reservation.</p>
      </div>
    </div>
  `,

  bookingDeclined: (data: {
    guestName: string;
    requestNumber: string;
    reason?: string;
    statusUrl: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREENGRAY GUEST HOUSE</h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #B95757; margin-top: 0;">Reservation Request Update</h2>
        <p>Dear <strong>${escapeHtml(data.guestName)}</strong>,</p>
        <p>Unfortunately, we are unable to approve your booking request <strong>${escapeHtml(data.requestNumber)}</strong> for the requested room or dates.</p>
        ${
          data.reason
            ? `<p style="background: #fcf0f0; border-left: 4px solid #B95757; padding: 12px; color: #752929;"><strong>Note from staff:</strong> ${escapeHtml(data.reason)}</p>`
            : ""
        }
        <p>However, we have prepared <strong>alternative available room suggestions</strong> across our Kumasi and Kwabenya (Accra) branches.</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${escapeHtml(data.statusUrl)}" style="background: #24332F; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">View Alternative Suggestions</a>
        </div>
      </div>
    </div>
  `,

  bookingConfirmed: (data: {
    guestName: string;
    bookingNumber: string;
    branchName: string;
    roomName: string;
    checkIn: string;
    checkOut: string;
    amountPaid: string;
    paymentRef: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREENGRAY GUEST HOUSE</h1>
        <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 14px;">Reservation Confirmed</p>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #3F7D5A; margin-top: 0;">Your Stay is Confirmed!</h2>
        <p>Hello <strong>${escapeHtml(data.guestName)}</strong>,</p>
        <p>We are delighted to confirm your upcoming stay at <strong>${escapeHtml(data.branchName)}</strong>. Your payment has been verified successfully.</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Booking Confirmation #:</strong> <span style="font-size: 16px; font-weight: bold; color: #24332F;">${escapeHtml(data.bookingNumber)}</span></p>
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${escapeHtml(data.branchName)}</p>
          <p style="margin: 4px 0;"><strong>Room:</strong> ${escapeHtml(data.roomName)}</p>
          <p style="margin: 4px 0;"><strong>Check-in:</strong> ${escapeHtml(data.checkIn)}</p>
          <p style="margin: 4px 0;"><strong>Check-out:</strong> ${escapeHtml(data.checkOut)}</p>
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ${escapeHtml(data.amountPaid)}</p>
          <p style="margin: 4px 0;"><strong>Payment Reference:</strong> ${escapeHtml(data.paymentRef)}</p>
        </div>
        <p>We look forward to welcoming you!</p>
      </div>
    </div>
  `,

  bookingCancelled: (data: {
    guestName: string;
    bookingNumber: string;
    branchName: string;
    reason?: string;
  }) => `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREENGRAY GUEST HOUSE</h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #B95757; margin-top: 0;">Booking Cancelled</h2>
        <p>Dear <strong>${escapeHtml(data.guestName)}</strong>,</p>
        <p>Your reservation <strong>${escapeHtml(data.bookingNumber)}</strong> at <strong>${escapeHtml(data.branchName)}</strong> has been cancelled.</p>
        ${
          data.reason
            ? `<p style="background: #fcf0f0; border-left: 4px solid #B95757; padding: 12px; color: #752929;"><strong>Note:</strong> ${escapeHtml(data.reason)}</p>`
            : ""
        }
        <p style="color: #52635D; font-size: 14px;">If you have any questions regarding refunds or rebooking, please contact our front desk directly.</p>
      </div>
    </div>
  `,
};
