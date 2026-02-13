import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req) {
  const { token, password } = await req.json();

  const [rows] = await db.query(
    "SELECT id FROM users WHERE reset_token=? AND reset_expires > NOW() LIMIT 1",
    [token]
  );

  if (!rows.length)
    return NextResponse.json({ error: "Token invalid / expired" }, { status: 400 });

  const hash = await bcrypt.hash(password, 10);

  await db.query(
    "UPDATE users SET password=?, reset_token=NULL, reset_expires=NULL WHERE id=?",
    [hash, rows[0].id]
  );

  return NextResponse.json({ success: true });
}
