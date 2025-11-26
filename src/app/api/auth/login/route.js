import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { comparePassword, signToken } from "@/src/lib/auth";
import { serialize } from "cookie";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email dan password diperlukan" }, { status: 400 });
    }

    const [rows] = await db.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: "Email / password salah" }, { status: 401 });
    }

    const user = rows[0];
    const ok = await comparePassword(password, user.password);
    if (!ok) {
      return NextResponse.json({ error: "Email / password salah" }, { status: 401 });
    }

    // sign jwt (skip password)
    const token = signToken({ id: user.id, role: user.role, email: user.email, name: user.name });

    // set HttpOnly cookie
    const cookie = serialize("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({ success: true, user: { id: user.id, name: user.name, role: user.role } }, {
      status: 200,
      headers: { "Set-Cookie": cookie },
    });

  } catch (err) {
    console.error("LOGIN ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
