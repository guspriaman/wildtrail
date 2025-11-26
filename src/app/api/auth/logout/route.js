import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });

  // Hapus cookie JWT
  response.cookies.set({
    name: "token",
    value: "",
    path: "/",
    maxAge: 0,             // langsung expire
    httpOnly: true,        // HttpOnly tetap
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}
