import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const secret = request.headers.get("x-cron-secret");
    if (secret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const threeHoursLater = new Date(now.getTime() + 3 * 60 * 60 * 1000);

    // Find assignments that need reminders
    const assignmentsToRemind = await prisma.azaanAssignment.findMany({
      where: {
        reminderSent: false,
        azaanDateTime: {
          gte: now,
          lte: threeHoursLater,
        },
      },
      include: { user: true, application: true },
    });

    console.log(`Found ${assignmentsToRemind.length} assignments to remind`);

    for (const assignment of assignmentsToRemind) {
      // Create notification
      await prisma.notification.create({
        data: {
          userId: assignment.userId,
          type: "reminder",
          title: "Azaan Reminder",
          message: `You have Azaan for ${assignment.slot} in 3 hours at ${new Date(
            assignment.azaanDateTime
          ).toLocaleTimeString()}.`,
        },
      });

      // Mark reminder as sent
      await prisma.azaanAssignment.update({
        where: { id: assignment.id },
        data: { reminderSent: true },
      });
    }

    return NextResponse.json({
      success: true,
      remindersCount: assignmentsToRemind.length,
    });
  } catch (error) {
    console.error("Error in reminder cron:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
