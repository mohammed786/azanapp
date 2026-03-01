import cron from "node-cron";
import { prisma } from "@/lib/db";
import { calculateReminderTime } from "@/lib/utils";

let cronJob: cron.ScheduledTask | null = null;

export function startReminderCron() {
  if (cronJob) {
    console.log("Cron job already running");
    return;
  }

  // Run every hour
  cronJob = cron.schedule("0 * * * *", async () => {
    try {
      console.log("Running reminder cron job...");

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

        console.log(`Reminder sent for assignment ${assignment.id}`);
      }

      console.log("Reminder cron job completed");
    } catch (error) {
      console.error("Error in reminder cron job:", error);
    }
  });

  console.log("Reminder cron job started");
}

export function stopReminderCron() {
  if (cronJob) {
    cronJob.stop();
    cronJob = null;
    console.log("Reminder cron job stopped");
  }
}
