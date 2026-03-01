import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const preferredSlot = formData.get("preferredSlot") as string;
    const audioFile = formData.get("audioFile") as File;

    if (!preferredSlot || !audioFile) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!["Fajr", "Zuhr", "Maghrib"].includes(preferredSlot)) {
      return NextResponse.json(
        { error: "Invalid slot" },
        { status: 400 }
      );
    }

    if (audioFile.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large" },
        { status: 400 }
      );
    }

    if (!audioFile.type.startsWith("audio/")) {
      return NextResponse.json(
        { error: "Invalid file type" },
        { status: 400 }
      );
    }

    // Save audio file
    const uploadsDir = join(process.cwd(), "public/uploads/azan");
    await mkdir(uploadsDir, { recursive: true });

    const filename = `${session.userId}-${Date.now()}.mp3`;
    const filepath = join(uploadsDir, filename);
    const buffer = await audioFile.arrayBuffer();
    await writeFile(filepath, Buffer.from(buffer));

    // Create application
    const application = await prisma.azaanApplication.create({
      data: {
        userId: session.userId,
        preferredSlot,
        audioUrl: `/uploads/azan/${filename}`,
        status: "pending",
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: session.userId,
        type: "application",
        title: "Application Submitted",
        message: `Your Azaan application for ${preferredSlot} has been submitted for review.`,
      },
    });

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error("Submit application error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
