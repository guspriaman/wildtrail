import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function POST(req) {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Missing comment ID" },
        { status: 400 }
      );
    }

    await db.query(
      "UPDATE comments SET status='approved' WHERE id=?",
      [id]
    );

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
