export type AuthRole = "admin" | "karyawan";

export interface AuthTokenPayload {
  id: number;
  role: AuthRole;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

export interface FetchError extends Error {
  status?: number;
}
