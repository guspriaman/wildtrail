import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { hashPassword } from "@/src/lib/auth";
import { requireRole } from "@/src/lib/requireAuth";
import type { AuthRole } from "@/src/types/auth";
import type { UserIdRow } from "@/src/types/user";

interface RegisterBody {
  name: string;
  email: string;
  password: string;
  role?: AuthRole;
}

export async function POST(req: Request) {
  try {
    const payload = requireRole(req, ["admin"]);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { name, email, password, role } = (await req.json()) as RegisterBody;
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "name, email, password wajib" },
        { status: 400 }
      );
    }

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const existingUsers = existing as UserIdRow[];
    if (existingUsers.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 400 }
      );
    }

    const hashed = await hashPassword(password);
    const insertSql =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
    await db.query(insertSql, [
      name,
      email,
      hashed,
      role === "admin" ? "admin" : "karyawan",
    ]);

    return NextResponse.json({ success: true, message: "User berhasil dibuat" });
  } catch (err) {
    console.error("REGISTER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
