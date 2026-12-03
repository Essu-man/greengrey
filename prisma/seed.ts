import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Green Gray Guest House database...");

  // Clean existing tables in strict foreign-key dependency order
  await prisma.folioItem.deleteMany();
  await prisma.housekeepingLog.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.nightAudit.deleteMany();
  await prisma.pricingRule.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.bookingRequest.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.room.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.cmsContent.deleteMany();

  // 1. Create Branches
  const branch1 = await prisma.branch.create({
    data: {
      code: "GG-KUMASI",
      name: "GreenGrey Guest House — Kumasi",
      location: "Kumasi, Ashanti Region",
      address: "Kumasi, Ashanti Region, Ghana",
      phone: "+233 24 000 0001",
      email: "kumasi@greengrayguesthouse.com",
      heroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      description: "Our serene Kumasi sanctuary in the heart of the Ashanti Region. Thoughtfully designed with warm modern interiors, tranquil courtyard spaces, and attentive hospitality for business and leisure stays.",
      amenities: JSON.stringify(["High-Speed Wi-Fi", "24/7 Security", "Complimentary Breakfast", "Air Conditioning", "Smart TV", "Private Parking", "Garden Lounge"]),
      policies: JSON.stringify([
        "Check-in: 2:00 PM | Check-out: 11:00 AM",
        "No smoking inside room premises",
        "Valid government-issued ID required at check-in",
        "Free cancellation up to 48 hours before check-in",
      ]),
      checkInTime: "14:00",
      checkOutTime: "11:00",
    },
  });

  const branch2 = await prisma.branch.create({
    data: {
      code: "GG-KWABENYA",
      name: "GreenGray — Kwabenya (Accra)",
      location: "Kwabenya, Accra",
      address: "Kwabenya, Greater Accra, Ghana",
      phone: "+233 20 000 0002",
      email: "kwabenya@greengrayguesthouse.com",
      heroImage: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
      description: "A peaceful boutique retreat in Kwabenya, Accra, offering calm residential surroundings, spacious modern rooms, reliable high-speed Wi-Fi, and easy access to Northern Accra and Legon.",
      amenities: JSON.stringify(["High-Speed Wi-Fi", "24/7 Security", "24/7 Front Desk", "Private Parking", "Smart TV", "Workspace & Lounge"]),
      policies: JSON.stringify([
        "Check-in: 2:00 PM | Check-out: 11:00 AM",
        "Quiet hours from 10:00 PM",
        "Valid government-issued ID required at check-in",
      ]),
      checkInTime: "14:00",
      checkOutTime: "11:00",
    },
  });

  // 2. Create Rooms for Branch 1
  const roomsBranch1 = await Promise.all([
    prisma.room.create({
      data: {
        branchId: branch1.id,
        roomNumber: "101",
        name: "Deluxe Garden Suite",
        type: "DELUXE",
        basePrice: 650.0,
        capacity: 2,
        description: "Spacious king suite featuring direct pool garden access, custom dark oak furniture, plush bedding, and a marble rainfall shower.",
        amenities: JSON.stringify(["King Bed", "Private Terrace", "Rainfall Shower", "Smart TV", "Mini Fridge", "Work Desk"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "CLEAN",
        isActive: true,
      },
    }),
    prisma.room.create({
      data: {
        branchId: branch1.id,
        roomNumber: "102",
        name: "Executive King Suite",
        type: "EXECUTIVE",
        basePrice: 850.0,
        capacity: 2,
        description: "Premium corner suite with panoramic balcony, workstation, complimentary espresso bar, and soaking tub.",
        amenities: JSON.stringify(["King Bed", "Balcony", "Soaking Tub", "Nespresso Machine", "High-Speed Wi-Fi"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "CLEAN",
        isActive: true,
      },
    }),
    prisma.room.create({
      data: {
        branchId: branch1.id,
        roomNumber: "103",
        name: "Standard Classic Room",
        type: "STANDARD",
        basePrice: 450.0,
        capacity: 2,
        description: "Cozy minimalist room designed for effortless comfort with plush queen bed, ambient warm lighting, and sleek work counter.",
        amenities: JSON.stringify(["Queen Bed", "Ensuite Bath", "AC", "Smart TV"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "CLEAN",
        isActive: true,
      },
    }),
    prisma.room.create({
      data: {
        branchId: branch1.id,
        roomNumber: "104",
        name: "Presidential Penthouse",
        type: "SUITE",
        basePrice: 1250.0,
        capacity: 4,
        description: "The pinnacle of Green Gray luxury. Features dual master suites, private lounge area, personal butler service, and rooftop jacuzzi access.",
        amenities: JSON.stringify(["2 Master Bedrooms", "Private Living Room", "Roof Jacuzzi", "Butler Service", "Full Kitchenette"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "CLEAN",
        isActive: true,
      },
    }),
  ]);

  // 3. Create Rooms for Branch 2 (Kwabenya, Accra)
  await Promise.all([
    prisma.room.create({
      data: {
        branchId: branch2.id,
        roomNumber: "201",
        name: "Kwabenya Deluxe Room",
        type: "DELUXE",
        basePrice: 580.0,
        capacity: 2,
        description: "Elegant modern room in Kwabenya with calm residential views, plush bedding, air conditioning, and a dedicated workstation.",
        amenities: JSON.stringify(["King Bed", "Workstation", "Smart TV", "AC", "Safe"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "CLEAN",
        isActive: true,
      },
    }),
    prisma.room.create({
      data: {
        branchId: branch2.id,
        roomNumber: "202",
        name: "Serene Sky Suite",
        type: "EXECUTIVE",
        basePrice: 780.0,
        capacity: 2,
        description: "Upper floor suite with floor-to-ceiling windows, deep soaking bathtub, and evening wine pairing service.",
        amenities: JSON.stringify(["King Bed", "Floor-to-Ceiling Windows", "Deep Tub", "Wine Bar"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "DIRTY",
        isActive: true,
      },
    }),
    prisma.room.create({
      data: {
        branchId: branch2.id,
        roomNumber: "203",
        name: "Standard Quiet Room",
        type: "STANDARD",
        basePrice: 420.0,
        capacity: 2,
        description: "Peaceful quiet-wing room designed for optimal sleep and restful stays.",
        amenities: JSON.stringify(["Queen Bed", "Soundproof Windows", "Ensuite Bath"]),
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80",
        ]),
        status: "CLEAN",
        isActive: true,
      },
    }),
  ]);

  // 4. Create Staff Accounts with bcrypt-hashed passwords
  const [adminHash, managerHash, frontDeskHash] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("manager123", 10),
    bcrypt.hash("frontdesk123", 10),
  ]);

  const adminStaff = await prisma.staff.create({
    data: {
      name: "Emmanuel Admin",
      email: "admin@greengray.com",
      passwordHash: adminHash,
      role: "ADMIN",
      branchId: null,
    },
  });

  await prisma.staff.createMany({
    data: [
      {
        name: "Ama Mensah",
        email: "manager1@greengray.com",
        passwordHash: managerHash,
        role: "BRANCH_MANAGER",
        branchId: branch1.id,
      },
      {
        name: "Kofi Owusu",
        email: "frontdesk1@greengray.com",
        passwordHash: frontDeskHash,
        role: "FRONT_DESK",
        branchId: branch1.id,
      },
      {
        name: "Abena Serwaa",
        email: "frontdesk2@greengray.com",
        passwordHash: frontDeskHash,
        role: "FRONT_DESK",
        branchId: branch2.id,
      },
    ],
  });

  // 5. Create Sample Guests & Bookings
  const guest1 = await prisma.guest.create({
    data: {
      fullName: "Dr. Kwesi Appiah",
      email: "kwesi.appiah@example.com",
      phone: "+233 24 444 5555",
      notes: "Frequent business traveler, prefers quiet upper floor room.",
    },
  });

  const guest2 = await prisma.guest.create({
    data: {
      fullName: "Sarah Jenkins",
      email: "sarah.j@example.com",
      phone: "+44 7700 900077",
      notes: "Anniversary guest. Requested extra pillows.",
    },
  });

  await prisma.bookingRequest.create({
    data: {
      requestNumber: "REQ-2026-001",
      guestId: guest2.id,
      branchId: branch1.id,
      roomType: "DELUXE",
      checkInDate: new Date("2026-12-15"),
      checkOutDate: new Date("2026-12-18"),
      guestsCount: 2,
      totalAmount: 1950.0,
      status: "PENDING",
    },
  });

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const nextThreeDays = new Date(today);
  nextThreeDays.setDate(today.getDate() + 3);

  const booking1 = await prisma.booking.create({
    data: {
      bookingNumber: "GG-BOOK-8821",
      guestId: guest1.id,
      roomId: roomsBranch1[0].id,
      branchId: branch1.id,
      checkInDate: tomorrow,
      checkOutDate: nextThreeDays,
      guestsCount: 2,
      totalAmount: 1530.0, // 1300 room + 230 folio items
      paymentStatus: "SUCCESSFUL",
      bookingStatus: "CONFIRMED",
      bookingSource: "ONLINE",
      paystackRef: "GG-PAY-993821",
      notes: "Paid via Paystack Card",
    },
  });

  await prisma.payment.create({
    data: {
      bookingId: booking1.id,
      guestId: guest1.id,
      amount: 1300.0,
      currency: "GHS",
      method: "PAYSTACK",
      status: "SUCCESSFUL",
      reference: "GG-PAY-993821",
      metadata: JSON.stringify({ cardType: "Visa", last4: "4242" }),
    },
  });

  // 6. Seed Pricing Rules
  await prisma.pricingRule.createMany({
    data: [
      {
        branchId: branch1.id,
        name: "Weekend Luxury Surcharge (+15%)",
        multiplier: 1.15,
        weekendOnly: true,
        isActive: true,
      },
      {
        branchId: branch2.id,
        name: "Kwabenya Peak Season (+20%)",
        multiplier: 1.2,
        weekendOnly: false,
        isActive: true,
      },
    ],
  });

  // 7. Seed Folio Add-on Items (using real adminStaff.id)
  await prisma.folioItem.createMany({
    data: [
      {
        bookingId: booking1.id,
        description: "Airport Executive Shuttle Service",
        category: "AIRPORT_SHUTTLE",
        amount: 150.0,
        staffId: adminStaff.id,
      },
      {
        bookingId: booking1.id,
        description: "Express Laundry & Dry Cleaning",
        category: "LAUNDRY",
        amount: 80.0,
        staffId: adminStaff.id,
      },
    ],
  });

  // 8. Seed Sample Night Audit Closing
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.nightAudit.create({
    data: {
      branchId: branch1.id,
      auditDate: yesterday,
      totalRevenue: 3450.0,
      cashTotal: 900.0,
      momoTotal: 1250.0,
      cardTotal: 0.0,
      paystackTotal: 1300.0,
      occupiedRooms: 3,
      totalRooms: 4,
      auditedByStaffId: adminStaff.id,
      notes: "Night audit balanced cleanly. Cash drawer verified by Emmanuel.",
    },
  });

  // 9. Seed CMS Initial Content & System Settings
  await prisma.cmsContent.createMany({
    data: [
      {
        key: "hero_title",
        section: "HERO",
        content: "Stay Comfortably. Experience GreenGray.",
      },
      {
        key: "hero_subtitle",
        section: "HERO",
        content:
          "Warm boutique hospitality and serene comfort across our two locations: GreenGrey Guest House — Kumasi and GreenGray — Kwabenya (Accra).",
      },
      {
        key: "about_text",
        section: "ABOUT",
        content:
          "GreenGray Guest House offers serene, modern boutique accommodation across Kumasi and Kwabenya (Accra), tailored for business travelers, families, and weekend retreats.",
      },
      { key: "setting_currency", section: "SETTINGS", content: "GHS" },
      { key: "setting_check_in_time", section: "SETTINGS", content: "14:00" },
      { key: "setting_check_out_time", section: "SETTINGS", content: "11:00" },
      { key: "setting_auto_email", section: "SETTINGS", content: "true" },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
