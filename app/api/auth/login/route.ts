import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createToken, setAuthCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jamaatId, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { jamaatId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid Jamaat ID or password" },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Invalid Jamaat ID or password" },
        { status: 401 }
      );
    }

    const token = await createToken({
      userId: user.id,
      jamaatId: user.jamaatId,
      isAdmin: user.isAdmin,
    });

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          jamaatId: user.jamaatId,
          name: user.name,
          isAdmin: user.isAdmin,
        },
      },
      { status: 200 }
    );

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400 }
    );
  }
}
