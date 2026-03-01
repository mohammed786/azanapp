const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.azaanAssignment.deleteMany();
  await prisma.azaanApplication.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      jamaatId: "ADMIN001",
      name: "Admin User",
      email: "admin@jamaat.local",
      passwordHash: adminPassword,
      isAdmin: true,
    },
  });

  // Create 5 sample users
  const users = [];
  for (let i = 1; i <= 5; i++) {
    const password = await bcrypt.hash("user123", 10);
    const user = await prisma.user.create({
      data: {
        jamaatId: `JAM${String(i).padStart(3, "0")}`,
        name: `User ${i}`,
        email: `user${i}@jamaat.local`,
        passwordHash: password,
        isAdmin: false,
      },
    });
    users.push(user);
  }

  // Create sample applications
  const slots = ["Fajr", "Zuhr", "Maghrib"];
  for (let i = 0; i < users.length; i++) {
    const slot = slots[i % slots.length];
    await prisma.azaanApplication.create({
      data: {
        userId: users[i].id,
        preferredSlot: slot,
        audioUrl: `/uploads/azan/sample-${i + 1}.mp3`,
        status: i < 3 ? "approved" : "pending",
      },
    });
  }

  // Create sample assignments for approved applications
  const approvedApps = await prisma.azaanApplication.findMany({
    where: { status: "approved" },
  });

  for (let i = 0; i < approvedApps.length; i++) {
    const app = approvedApps[i];
    const date = new Date();
    date.setDate(date.getDate() + i + 1);

    const slotHours = {
      Fajr: 5,
      Zuhr: 12,
      Maghrib: 18,
    };

    const hour = slotHours[app.preferredSlot] || 12;
    date.setHours(hour, 0, 0, 0);

    await prisma.azaanAssignment.create({
      data: {
        userId: app.userId,
        applicationId: app.id,
        slot: app.preferredSlot,
        azaanDateTime: date,
      },
    });
  }

  console.log("✅ Database seeded successfully!");
  console.log(`Created: 1 admin + 5 users + 5 applications + 3 assignments`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
