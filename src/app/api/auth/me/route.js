import { NextResponse } from "next/server";
import { parse } from "cookie";
import { verifyToken } from "@/src/lib/auth";
import { db } from "@/src/lib/db";

export async function GET(req) {
  try {
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = parse(cookieHeader || "");
    const token = cookies.token;
    if (!token) return NextResponse.json({ user: null });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ user: null });

    // optionally fetch fresh user from DB
    const [rows] = await db.query("SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1", [payload.id]);
    if (!rows || rows.length === 0) return NextResponse.json({ user: null });

    return NextResponse.json({ user: rows[0] });

  } catch (err) {
    console.error("ME ERROR", err);
    return NextResponse.json({ user: null });
  }
}
