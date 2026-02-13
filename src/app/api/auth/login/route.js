import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { comparePassword } from "@/src/lib/auth";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password diperlukan" },
        { status: 400 }
      );
    }

    const [rows] = await db.query("SELECT * FROM users WHERE email=? LIMIT 1", [
      email,
    ]);

    if (!rows.length) {
      return NextResponse.json(
        { error: "Email / password salah" },
        { status: 401 }
      );
    }

    const user = rows[0];

    const ok = await comparePassword(password, user.password);
    if (!ok) {
      return NextResponse.json(
        { error: "Email / password salah" },
        { status: 401 }
      );
    }

    // ===== GENERATE OTP =====
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 menit

    await db.query(
      "UPDATE users SET otp_code=?, otp_expires=?, email_verified=0 WHERE id=?",
      [otp, expires, user.id]
    );

    console.log(process.env.SMTP_HOST);
    console.log(process.env.SMTP_USER);

    // ===== KIRIM EMAIL OTP =====
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Admin Panel" <${process.env.SMTP_USER}>`,
      to: user.email,
      subject: "Kode OTP Login",
      html: `
        <p>Halo <b>${user.name}</b>,</p>
        <p>Kode OTP login kamu:</p>
        <h2>${otp}</h2>
        <p>Berlaku 10 menit</p>
      `,
    });

    return NextResponse.json({
      success: true,
      needOtp: true,
      userId: user.id,
    });
  } catch (err) {
    console.error("LOGIN OTP ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
