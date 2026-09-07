import nodemailer from "nodemailer";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || "reservations@greengrayguesthouse.com",
    pass: process.env.SMTP_PASSWORD || "app-password-placeholder",
  },
});

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  // If in dev mode or unconfigured password, log email to console & simulate send
  if (process.env.SMTP_PASSWORD === "app-password-placeholder" || !process.env.SMTP_USER) {
    console.log(`\n=================== [SIMULATED EMAIL LOG] ===================`);
    console.log(`TO: ${to}`);
    console.log(`SUBJECT: ${subject}`);
    console.log(`CONTENT SUMMARY:\n${html.replace(/<[^>]*>?/gm, '').substring(0, 300)}...`);
    console.log(`=============================================================\n`);
    return { success: true, messageId: `simulated-${Date.now()}` };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Green Gray Guest House" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error };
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
  }) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREEN GRAY GUEST HOUSE</h1>
        <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 14px;">Stay Comfortably. Experience Green Gray.</p>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #24332F; margin-top: 0;">Booking Request Received</h2>
        <p>Dear <strong>${data.guestName}</strong>,</p>
        <p>Thank you for submitting a reservation request with Green Gray Guest House. Our front desk staff is reviewing your request.</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Request Ref:</strong> ${data.requestNumber}</p>
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${data.branchName}</p>
          <p style="margin: 4px 0;"><strong>Room Category:</strong> ${data.roomType}</p>
          <p style="margin: 4px 0;"><strong>Check-in:</strong> ${data.checkIn}</p>
          <p style="margin: 4px 0;"><strong>Check-out:</strong> ${data.checkOut}</p>
          <p style="margin: 4px 0;"><strong>Estimated Total:</strong> ${data.totalAmount}</p>
        </div>
        <p style="color: #52635D; font-size: 14px;">Note: This is a pending request. Once approved by staff, you will receive payment instructions to confirm your booking.</p>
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
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREEN GRAY GUEST HOUSE</h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <div style="display: inline-block; background: #ebf6f0; color: #236940; padding: 6px 12px; border-radius: 4px; font-weight: bold; font-size: 13px; margin-bottom: 12px;">REQUEST APPROVED</div>
        <h2 style="color: #24332F; margin-top: 0;">Complete Payment to Confirm</h2>
        <p>Hello <strong>${data.guestName}</strong>,</p>
        <p>Great news! Your booking request <strong>${data.requestNumber}</strong> has been approved by Green Gray staff.</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${data.branchName}</p>
          <p style="margin: 4px 0;"><strong>Assigned Room:</strong> ${data.roomName}</p>
          <p style="margin: 4px 0;"><strong>Dates:</strong> ${data.checkIn} to ${data.checkOut}</p>
          <p style="margin: 4px 0;"><strong>Total Due:</strong> <span style="font-size: 18px; color: #24332F; font-weight: bold;">${data.totalAmount}</span></p>
        </div>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${data.paymentUrl}" style="background: #B79A68; color: #FFFFFF; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; display: inline-block;">Complete Secure Paystack Payment</a>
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
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREEN GRAY GUEST HOUSE</h1>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #B95757; margin-top: 0;">Reservation Request Update</h2>
        <p>Dear <strong>${data.guestName}</strong>,</p>
        <p>Unfortunately, we are unable to approve your booking request <strong>${data.requestNumber}</strong> for the requested room or dates.</p>
        ${data.reason ? `<p style="background: #fcf0f0; border-left: 4px solid #B95757; padding: 12px; color: #752929;"><strong>Note from staff:</strong> ${data.reason}</p>` : ''}
        <p>However, we have generated **alternative available room suggestions** and alternative dates across our Green Gray branches!</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${data.statusUrl}" style="background: #24332F; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">View Alternative Suggestions</a>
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
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
      <div style="background: #24332F; color: #FFFFFF; padding: 20px; border-radius: 6px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">GREEN GRAY GUEST HOUSE</h1>
        <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 14px;">Reservation Confirmed</p>
      </div>
      <div style="background: #FFFFFF; padding: 24px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
        <h2 style="color: #3F7D5A; margin-top: 0;">Your Stay is Confirmed!</h2>
        <p>Hello <strong>${data.guestName}</strong>,</p>
        <p>We are delighted to confirm your upcoming stay at Green Gray Guest House. Your payment has been verified successfully.</p>
        <div style="background: #EEF1EE; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Booking Confirmation #:</strong> <span style="font-size: 16px; font-weight: bold; color: #24332F;">${data.bookingNumber}</span></p>
          <p style="margin: 4px 0;"><strong>Branch:</strong> ${data.branchName}</p>
          <p style="margin: 4px 0;"><strong>Room:</strong> ${data.roomName}</p>
          <p style="margin: 4px 0;"><strong>Check-in:</strong> ${data.checkIn} (from 2:00 PM)</p>
          <p style="margin: 4px 0;"><strong>Check-out:</strong> ${data.checkOut} (until 11:00 AM)</p>
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ${data.amountPaid}</p>
          <p style="margin: 4px 0;"><strong>Paystack Reference:</strong> ${data.paymentRef}</p>
        </div>
        <p>We look forward to welcoming you!</p>
      </div>
    </div>
  `,
};
