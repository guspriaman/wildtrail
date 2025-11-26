import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { hashPassword, verifyToken } from "@/src/lib/auth";
import { parse } from "cookie";

async function requireAdmin(req) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = parse(cookieHeader || "");
  const token = cookies.token;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  return payload; // payload.role needed
}

export async function POST(req) {
  try {
    // only admin can register
    const payload = await requireAdmin(req);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { name, email, password, role } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json({ error: "name, email, password wajib" }, { status: 400 });
    }

    // check existing
    const [existing] = await db.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
    }

    const hashed = await hashPassword(password);
    const insertSql = "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
    await db.query(insertSql, [name, email, hashed, role === "admin" ? "admin" : "karyawan"]);

    return NextResponse.json({ success: true, message: "User berhasil dibuat" });

  } catch (err) {
    console.error("REGISTER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
