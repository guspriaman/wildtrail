

// import { NextResponse } from "next/server";
// import { verifyToken } from "@/src/lib/auth";

// export function proxy(req) {
//   const url = req.nextUrl.clone();
//   const pathname = url.pathname;

//   const isAdminRoute = pathname.startsWith("/admin");

//   if (isAdminRoute) {
//     const token = req.cookies.get("token")?.value;

//     let payload = null;
//     try {
//       payload = token ? verifyToken(token) : null;
//     } catch (err) {
//       payload = null;
//     }

//     // Jika token tidak valid → redirect login
//     if (!payload) {
//       const response = NextResponse.redirect(new URL("/login", req.url));
//       // optional: hapus cookie token
//       response.cookies.delete("token");
//       return response;
//     }

//     // Jika user role bukan admin → redirect login atau forbidden
//     if (payload.role !== "admin") {
//       return NextResponse.redirect(new URL("/login", req.url));
//     }
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/admin/:path*"],
// };


import { NextResponse } from "next/server";
import { verifyToken } from "@/src/lib/auth";

export function proxy(req) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    const token = req.cookies.get("token")?.value;

    let payload = null;
    try {
      payload = token ? verifyToken(token) : null;
    } catch (err) {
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

    if (payload.role !== "admin" && adminOnlyRoutes.some(r => pathname.startsWith(r))) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Role lain (karyawan) tetap bisa akses route yang diizinkan
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
