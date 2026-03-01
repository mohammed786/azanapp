import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId, reason } = await request.json();

    const application = await prisma.azaanApplication.update({
      where: { id: applicationId },
      data: { status: "rejected", rejectionReason: reason },
      include: { user: true },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: application.userId,
        type: "rejection",
        title: "Application Rejected",
        message: `Your Azaan application has been rejected. Reason: ${reason}`,
      },
    });

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error("Reject application error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
