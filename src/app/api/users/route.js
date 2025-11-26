import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { hashPassword, verifyToken } from "@/src/lib/auth";
import { parse } from "cookie";

// Fungsi helper untuk cek admin
async function requireAdmin(req) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = parse(cookieHeader || "");
  const token = cookies.token;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "admin") return null;
  return payload;
}

export async function GET() {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, role FROM users ORDER BY id DESC"
    );
    return NextResponse.json({ users: rows || [] });
  } catch (err) {
    console.error("GET USERS ERROR", err);
    return NextResponse.json(
      { error: "Gagal mengambil data users" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin)
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

    const { name, email, password, role } = await req.json();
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
    if (existing.length > 0)
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 400 }
      );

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
