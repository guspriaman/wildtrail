import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { signToken } from "@/src/lib/auth";
import { serialize } from "cookie";

export async function POST(req) {
  const { userId, otp } = await req.json();

  const [rows] = await db.query(
    "SELECT * FROM users WHERE id=? LIMIT 1",
    [userId]
  );

  if (!rows.length) {
    return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
  }

  const user = rows[0];

  if (!user.otp_code || user.otp_code !== otp) {
    return NextResponse.json({ error: "OTP salah" }, { status: 401 });
  }

  if (new Date(user.otp_expires) < new Date()) {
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
