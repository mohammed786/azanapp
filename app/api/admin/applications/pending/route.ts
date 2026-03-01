import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const applications = await prisma.azaanApplication.findMany({
      where: { status: "pending" },
      include: { user: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error("Get pending applications error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
