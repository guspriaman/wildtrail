import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { hashPassword } from "@/src/lib/auth";
import { requireRole } from "@/src/lib/requireAuth";
import type { AuthRole } from "@/src/types/auth";
import type { AuthUser } from "@/src/types/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateUserBody {
  name?: string;
  email?: string;
  password?: string;
  role?: AuthRole;
}

export async function GET(req: Request, context: RouteContext) {
  try {
    const admin = requireRole(req, ["admin"]);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await context.params;
    const [rows] = await db.query(
      "SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1",
      [id]
    );
    const users = rows as AuthUser[];

    if (users.length === 0) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ user: users[0] });
  } catch (err) {
    console.error("GET USER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const admin = requireRole(req, ["admin"]);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await context.params;
    const { name, email, password, role } = (await req.json()) as UpdateUserBody;

    const fields: string[] = [];
    const values: Array<string> = [];

    if (name) {
      fields.push("name = ?");
      values.push(name);
    }

    if (email) {
      fields.push("email = ?");
      values.push(email);
    }

    if (password) {
      const hashed = await hashPassword(password);
      fields.push("password = ?");
      values.push(hashed);
    }

    if (role) {
      fields.push("role = ?");
      values.push(role);
    }

    if (fields.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data yang diupdate" },
        { status: 400 }
      );
    }

    values.push(id);

    await db.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);

    return NextResponse.json({
      success: true,
      message: "User berhasil diupdate",
    });
  } catch (err) {
    console.error("UPDATE USER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const admin = requireRole(req, ["admin"]);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await context.params;
    await db.query("DELETE FROM users WHERE id = ?", [id]);

    return NextResponse.json({
      success: true,
      message: "User berhasil dihapus",
    });
  } catch (err) {
    console.error("DELETE USER ERROR", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
