import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import bcrypt from "bcryptjs";
import type { UserIdRow } from "@/src/types/user";

interface ResetPasswordBody {
  token: string;
  password: string;
}

export async function POST(req: Request) {
  const { token, password } = (await req.json()) as ResetPasswordBody;

  const [rows] = await db.query(
    "SELECT id FROM users WHERE reset_token=? AND reset_expires > NOW() LIMIT 1",
    [token]
  );
  const users = rows as UserIdRow[];

  if (users.length === 0) {
    return NextResponse.json(
      { error: "Token invalid / expired" },
      { status: 400 }
    );
  }

  const hash = await bcrypt.hash(password, 10);

  await db.query(
    "UPDATE users SET password=?, reset_token=NULL, reset_expires=NULL WHERE id=?",
    [hash, users[0].id]
  );

  return NextResponse.json({ success: true });
}
