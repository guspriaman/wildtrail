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

export async function GET(req, { params }) {
  try {
    const id = params.id;
    const [rows] = await db.query("SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1", [id]);
    if (!rows || rows.length === 0) return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ user: rows[0] });
  } catch (err) {
    console.error("GET USER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

    const id = params.id;
    const { name, email, password, role } = await req.json();

    const fields = [];
    const values = [];

    if (name) { fields.push("name = ?"); values.push(name); }
    if (email) { fields.push("email = ?"); values.push(email); }
    if (password) {
      const hashed = await hashPassword(password);
      fields.push("password = ?");
      values.push(hashed);
    }
    if (role) { fields.push("role = ?"); values.push(role); }

    values.push(id);

    await db.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);

    return NextResponse.json({ success: true, message: "User berhasil diupdate" });
  } catch (err) {
    console.error("UPDATE USER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

    const id = params.id;
    await db.query("DELETE FROM users WHERE id = ?", [id]);

    return NextResponse.json({ success: true, message: "User berhasil dihapus" });
  } catch (err) {
    console.error("DELETE USER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
