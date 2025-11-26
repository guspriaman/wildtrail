import { parse } from "cookie";
import { verifyToken } from "@/src/lib/auth";

export function getAuthPayloadFromReq(req) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = parse(cookieHeader || "");
  const token = cookies.token;
  if (!token) return null;
  return verifyToken(token);
}

export function requireRole(req, roles = []) {
  const payload = getAuthPayloadFromReq(req);
  if (!payload) return null;
  if (!roles.includes(payload.role)) return null;
  return payload;
}
