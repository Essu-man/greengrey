# SMTP Environment Variables (Gmail App Password Integration)

To send live transactional booking emails (request received, staff alert, approval/payment link, confirmation, cancellation), add the following variables to your `.env` or `.env.local` file:

```env
# SMTP Server Settings (Gmail SSL/TLS Defaults)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true

# SMTP Credentials
SMTP_USER=your_gmail_address@gmail.com
SMTP_PASSWORD=your_16_char_gmail_app_password

# Sender Settings
SMTP_FROM_EMAIL=your_gmail_address@gmail.com
SMTP_FROM_NAME="GreenGray Guest House"

# Optional: Receives instant alerts when guests submit new online booking requests
ADMIN_NOTIFICATION_EMAIL=reservations@greengrayguesthouse.com
```

## How to Get Your Gmail App Password

1. Open [Google Account Settings](https://myaccount.google.com/) and select **Security**.
2. Enable **2-Step Verification** if it is not already turned on.
3. Open **2-Step Verification** → scroll down to **App passwords** (or search "App passwords").
4. Create an app password named `GreenGray Guest House`.
5. Copy the 16-character password and paste it into `SMTP_PASSWORD` **without spaces**.

## Testing SMTP

You can verify delivery from the command line:

```bash
bun scripts/test-email.ts your-email@gmail.com
```

Or use the **Send Test Email** button inside `/dashboard/settings` once signed in as Admin.

## Troubleshooting

* **Port 465 blocked?** Switch to `SMTP_PORT=587` and `SMTP_SECURE=false` (STARTTLS).
* **Local dev fallback:** Outside production, if `SMTP_PASSWORD` is left as a placeholder, emails are logged to the server console instead of failing.
