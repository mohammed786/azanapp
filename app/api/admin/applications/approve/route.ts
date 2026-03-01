import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await request.json();

    const application = await prisma.azaanApplication.update({
      where: { id: applicationId },
      data: { status: "approved" },
      include: { user: true },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: application.userId,
        type: "approval",
        title: "Application Approved",
        message: `Your Azaan application for ${application.preferredSlot} has been approved!`,
      },
    });

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error("Approve application error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
