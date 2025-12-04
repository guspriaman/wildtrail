// import { db } from "@/src/lib/db";
// import { writeFile } from "fs/promises";
// import path from "path";
// import crypto from "crypto";

// export async function POST(req) {
//   try {
//     const formData = await req.formData();
//     const file = formData.get("file");

//     if (!file) {
//       return Response.json({ error: "File tidak ada" }, { status: 400 });
//     }

//     // Convert file buffer
//     const bytes = await file.arrayBuffer();
//     const buffer = Buffer.from(bytes);

//     // Generate hash untuk deteksi duplikat
//     const hash = crypto.createHash("md5").update(buffer).digest("hex");

//     // Cek apakah file sudah pernah diupload
//     const [rows] = await db.query(
//       "SELECT * FROM media_library WHERE hash = ?",
//       [hash]
//     );

//     if (rows.length > 0) {
//       // Jika file sama sudah ada → tidak upload ulang
//       return Response.json({
//         success: true,
//         reused: true,
//         id: rows[0].id,
//         url: rows[0].url,
//       });
//     }

//     // Generate nama file
//     const fileName = `${Date.now()}-${file.name}`;
//     const uploadPath = path.join(process.cwd(), "public/media", fileName);

//     // Simpan file fisik
//     await writeFile(uploadPath, buffer);

//     const url = `/media/${fileName}`;

//     // Masukkan ke database
//     await db.query(
//       "INSERT INTO media_library (filename, url, hash, mime) VALUES (?,?,?,?)",
//       [fileName, url, hash, file.type]
//     );

//     return Response.json({
//       success: true,
//       reused: false,
//       url,
//       fileName,
//     });
//   } catch (err) {
//     console.log("UPLOAD ERROR:", err);
//     return Response.json({ error: "Upload gagal" }, { status: 500 });
//   }
// }


import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const title = form.get("title") || null;
    const alt = form.get("alt") || null;

    if (!file) return NextResponse.json({ success: false, error: "File tidak ditemukan" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const hash = crypto.createHash("md5").update(buffer).digest("hex");

    // cek duplikat pakai hash
    const [exist] = await db.query("SELECT * FROM media_library WHERE hash = ?", [hash]);
    if (exist.length > 0) {
      return NextResponse.json({
        success: true,
        reused: true,
        data: exist[0]
      });
    }

    // simpan fisik
    const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const publicDir = path.join(process.cwd(), "public/media");
    const savePath = path.join(publicDir, filename);

    // pastikan folder ada
    await writeFile(savePath, buffer);

    const url = `/media/${filename}`;

    // insert DB
    const [insert] = await db.query(
      "INSERT INTO media_library (filename, url, hash, mime, title, alt) VALUES (?, ?, ?, ?, ?, ?)",
      [filename, url, hash, file.type, title, alt]
    );

    const [newRow] = await db.query("SELECT id, filename, url, mime, title, alt, created_at FROM media_library WHERE id = ?", [insert.insertId]);

    return NextResponse.json({
      success: true,
      reused: false,
      data: newRow[0]
    });
  } catch (err) {
    console.error("UPLOAD ERROR", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
