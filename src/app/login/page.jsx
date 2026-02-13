"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./LoginPage.module.scss";

export default function LoginPage() {
  const router = useRouter();

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP form
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState(null);

  const [loading, setLoading] = useState(false);

  // ===== STEP 1: LOGIN EMAIL + PASSWORD =====
  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.needOtp) {
        // OTP dikirim ke email
        setUserId(data.userId);
        setShowOtp(true);
      } else if (res.ok) {
        // fallback, kalau OTP tidak diaktifkan
        router.replace("/admin");
      } else {
        alert(data.error || "Login gagal");
      }
    } catch (err) {
      setLoading(false);
      alert("Server error");
    }
  }

  // ===== STEP 2: VERIFY OTP =====
  async function handleVerifyOtp(e) {
    e.preventDefault();
    if (!otp) return alert("Masukkan kode OTP");

    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, otp }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        router.replace("/admin");
      } else {
        alert(data.error || "OTP salah atau kadaluarsa");
      }
    } catch (err) {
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
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className={styles.passwordWrap}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <span
                className={styles.eye}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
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
              onChange={(e) => setOtp(e.target.value)}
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

        <span className={styles.footer}>© Secure Admin Panel</span>
      </div>
    </div>
  );
}
