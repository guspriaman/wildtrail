import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import crypto from "crypto";
import nodemailer from "nodemailer";
import type { ResettableUserRow } from "@/src/types/user";

interface ForgotPasswordBody {
  email: string;
}

export async function POST(req: Request) {
  const { email } = (await req.json()) as ForgotPasswordBody;

  const [rows] = await db.query(
    "SELECT id,name,email FROM users WHERE email=? LIMIT 1",
    [email]
  );
  const users = rows as ResettableUserRow[];

  if (users.length === 0) {
    return NextResponse.json({ message: "Jika email ada, link dikirim." });
  }

  const user = users[0];

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 15 * 60 * 1000);

  await db.query(
    "UPDATE users SET reset_token=?, reset_expires=? WHERE id=?",
    [token, expires, user.id]
  );

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const link = `${process.env.APP_URL}/reset-password?token=${token}`;

  await transporter.sendMail({
    to: user.email,
    from: `"WildTrail Admin" <${process.env.SMTP_USER}>`,
    subject: "Reset Password",
    html: `
    <p>Halo ${user.name}</p>
    <a href="${link}">Klik untuk reset password</a>
    <p>Berlaku 15 menit</p>
    `,
  });

  return NextResponse.json({ message: "Jika email ada, link dikirim." });
}
