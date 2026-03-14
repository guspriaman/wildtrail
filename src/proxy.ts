import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/src/lib/auth";

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    const token = req.cookies.get("token")?.value;

    let payload = null;
    try {
      payload = token ? verifyToken(token) : null;
    } catch {
      payload = null;
    }

    // Token tidak valid → redirect login
    if (!payload) {
      const response = NextResponse.redirect(new URL("/login", req.url));
      response.cookies.delete("token");
      return response;
    }

    // Role-based access
    const adminOnlyRoutes = [
      "/admin/users",
      "/admin/users/create",
      "/admin/posts/delete", // contoh route khusus admin
    ];

    if (
      payload.role !== "admin" &&
      adminOnlyRoutes.some((route) => pathname.startsWith(route))
    ) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Role lain (karyawan) tetap bisa akses route yang diizinkan
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
