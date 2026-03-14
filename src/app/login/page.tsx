"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./LoginPage.module.scss";

type LoginResponse = {
  needOtp?: boolean;
  userId?: number;
  error?: string;
};

type VerifyOtpResponse = {
  success?: boolean;
  error?: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: { preventDefault(): void }) {
    event.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data: LoginResponse = await res.json();
      setLoading(false);

      if (res.ok && data.needOtp) {
        setUserId(data.userId ?? null);
        setShowOtp(true);
      } else if (res.ok) {
        router.replace("/admin");
      } else {
        alert(data.error || "Login gagal");
      }
    } catch {
      setLoading(false);
      alert("Server error");
    }
  }

  async function handleVerifyOtp(event: { preventDefault(): void }) {
    event.preventDefault();
    if (!otp) return alert("Masukkan kode OTP");

    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, otp }),
      });

      const data: VerifyOtpResponse = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        router.replace("/admin");
      } else {
        alert(data.error || "OTP salah atau kadaluarsa");
      }
    } catch {
      setLoading(false);
      alert("Server error saat verifikasi OTP");
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h1>Admin Access</h1>
        <p className={styles.subtitle}>Secure Management Portal</p>

        {!showOtp ? (
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <div className={styles.passwordWrap}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <span
                className={styles.eye}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </span>
            </div>

            <button disabled={loading}>
              {loading ? "Authenticating..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <p>Kode OTP telah dikirim ke email kamu</p>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              maxLength={6}
              required
            />
            <button disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}
        <p
          onClick={() => router.push("/forgot-password")}
          style={{
            marginTop: "10px",
            cursor: "pointer",
            fontSize: "13px",
            letterSpacing: "1px",
          }}
        >
          Forgot password?
        </p>

        <span className={styles.footer}>WildTrail Admin Panel</span>
      </div>
    </div>
  );
}
