import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { year, month } = Object.fromEntries(request.nextUrl.searchParams);

    if (!year || !month) {
      return NextResponse.json(
        { error: "Missing year or month" },
        { status: 400 }
      );
    }

    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);

    const assignments = await prisma.azaanAssignment.findMany({
      where: {
        azaanDateTime: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: { user: true, application: true },
    });

    const approvedUsers = await prisma.azaanApplication.findMany({
      where: { status: "approved" },
      include: { user: true },
    });

    return NextResponse.json({
      assignments,
      approvedUsers,
      month: parseInt(month),
      year: parseInt(year),
    });
  } catch (error) {
    console.error("Get calendar error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
