import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import type { UploadResponse } from "@/src/types/api";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), "public/uploads");

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}-${file.name}`;
    const filepath = path.join(uploadDir, filename);

    fs.writeFileSync(filepath, buffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/${filename}`,
    } satisfies UploadResponse);
  } catch (error) {
    const details = error instanceof Error ? error.message : "Server error";
    console.error("UPLOAD ERROR:", error);
    return NextResponse.json(
      { error: "Upload failed", details },
      { status: 500 }
    );
  }
}
