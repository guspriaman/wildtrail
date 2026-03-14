import { parse } from "cookie";
import { verifyToken } from "@/src/lib/auth";
import type { AuthRole, AuthTokenPayload } from "@/src/types/auth";

type RequestLike = Pick<Request, "headers">;

export function getAuthPayloadFromReq(
  req: RequestLike
): AuthTokenPayload | null {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = parse(cookieHeader || "");
  const token = cookies.token;
  if (!token) return null;
  return verifyToken(token);
}

export function requireRole(
  req: RequestLike,
  roles: AuthRole[] = []
): AuthTokenPayload | null {
  const payload = getAuthPayloadFromReq(req);
  if (!payload) return null;
  if (!roles.includes(payload.role)) return null;
  return payload;
}
