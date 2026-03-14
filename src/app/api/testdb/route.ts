import { db } from "@/src/lib/db";
import type { TestDbResponse } from "@/src/types/api";
import type { ResultRow } from "@/src/types/content";

export async function GET() {
  try {
    const [rows] = await db.query("SELECT 1 + 1 AS result");

    return Response.json({
      success: true,
      result: (rows as ResultRow[])[0]?.result,
    } satisfies TestDbResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({
      success: false,
      error: message,
    } satisfies TestDbResponse);
  }
}
