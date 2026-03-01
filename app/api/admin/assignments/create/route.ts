import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId, azaanDateTime } = await request.json();

    const application = await prisma.azaanApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    const assignment = await prisma.azaanAssignment.create({
      data: {
        userId: application.userId,
        applicationId,
        slot: application.preferredSlot,
        azaanDateTime: new Date(azaanDateTime),
      },
      include: { user: true, application: true },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: application.userId,
        type: "assignment",
        title: "Azaan Assignment",
        message: `You have been assigned to perform Azaan for ${application.preferredSlot} on ${new Date(azaanDateTime).toLocaleDateString()}.`,
      },
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
