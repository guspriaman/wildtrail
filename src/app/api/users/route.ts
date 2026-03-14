import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { hashPassword } from "@/src/lib/auth";
import { requireRole } from "@/src/lib/requireAuth";
import type { AuthRole } from "@/src/types/auth";
import type { AuthUser, UserIdRow } from "@/src/types/user";

interface CreateUserBody {
  name: string;
  email: string;
  password: string;
  role?: AuthRole;
}

export async function GET(req: Request) {
  try {
    const admin = requireRole(req, ["admin"]);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const [rows] = await db.query(
      "SELECT id, name, email, role FROM users ORDER BY id DESC"
    );

    return NextResponse.json({ users: (rows as AuthUser[]) || [] });
  } catch (err) {
    console.error("GET USERS ERROR", err);
    return NextResponse.json(
      { error: "Gagal mengambil data users" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = requireRole(req, ["admin"]);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { name, email, password, role } = (await req.json()) as CreateUserBody;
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
    await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashed, role === "admin" ? "admin" : "karyawan"]
    );

    return NextResponse.json({
      success: true,
      message: "User berhasil dibuat",
    });
  } catch (err) {
    console.error("POST USERS ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
