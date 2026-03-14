import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { signToken } from "@/src/lib/auth";
import { serialize } from "cookie";
import type { OtpUserRow } from "@/src/types/user";

interface VerifyOtpBody {
  userId: number;
  otp: string;
}

export async function POST(req: Request) {
  const { userId, otp } = (await req.json()) as VerifyOtpBody;

  const [rows] = await db.query(
    "SELECT * FROM users WHERE id=? LIMIT 1",
    [userId]
  );
  const users = rows as OtpUserRow[];

  if (users.length === 0) {
    return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
  }

  const user = users[0];

  if (!user.otp_code || user.otp_code !== otp) {
    return NextResponse.json({ error: "OTP salah" }, { status: 401 });
  }

  if (!user.otp_expires || new Date(user.otp_expires) < new Date()) {
    return NextResponse.json({ error: "OTP kadaluarsa" }, { status: 401 });
  }

  // clear OTP + mark verified
  await db.query(
    "UPDATE users SET otp_code=NULL, otp_expires=NULL, email_verified=1 WHERE id=?",
    [user.id]
  );

  // ===== SIGN JWT =====
  const token = signToken({
    id: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });

  const cookie = serialize("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json(
    {
      success: true,
      user: { id: user.id, name: user.name, role: user.role },
    },
    {
      headers: { "Set-Cookie": cookie },
    }
  );
}
