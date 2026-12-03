# Green Gray Guest House — Booking & Property Management System (GGMS)

Multi-branch hospitality storefront and staff Property Management System built with **Next.js 16**, **React 19**, **Prisma**, **Firebase Authentication**, and **Tailwind CSS 4**.

## Key Features

- **Public Storefront:** Branch showcase, room directory & detail pages, CMS-driven hero/about copy, online reservation request flow with dynamic pricing, and reservation status lookup.
- **Firebase Auth + Signed Session Cookies:** Staff login via Firebase Auth (`idToken` verified by Firebase Admin SDK + `HttpOnly` session cookies), with an automatic bcrypt + HMAC-signed cookie dev fallback when Firebase keys are not yet configured.
- **Role-Based Access Control & Branch Scoping:** Server-enforced permissions (`ADMIN`, `BRANCH_MANAGER`, `FRONT_DESK`) and branch isolation across all dashboard routes and Server Actions.
- **Operations Suite:** Booking request approval/decline with real availability checks, walk-in bookings, check-in/check-out (auto-marking rooms `DIRTY`), housekeeping board, guest folios, night audit closings, dynamic pricing rules, live multi-branch financial reports with CSV export, and CMS editor.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values.
   - To enable **Firebase Auth**, set both `NEXT_PUBLIC_FIREBASE_*` and `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`.
   - Without Firebase keys, the app runs in local dev fallback mode using bcrypt-hashed passwords and HMAC-signed `HttpOnly` session cookies (`SESSION_SECRET`).

3. **Set up & seed the database:**
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the public site or `/login` for the staff portal.

## Default Seeded Staff Accounts (Dev)

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@greengray.com` | `admin123` |
| Branch Manager (Branch 1) | `manager1@greengray.com` | `manager123` |
| Front Desk (Branch 1) | `frontdesk1@greengray.com` | `frontdesk123` |
| Front Desk (Branch 2) | `frontdesk2@greengray.com` | `frontdesk123` |
