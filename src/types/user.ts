import type { AuthRole } from "@/src/types/auth";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: AuthRole;
}

export interface OtpUserRow extends AuthUser {
  password: string;
  otp_code: string | null;
  otp_expires: string | Date | null;
}

export interface ResettableUserRow extends AuthUser {
  reset_token: string | null;
  reset_expires: string | Date | null;
}

export interface UserIdRow {
  id: number;
}
