"use client";

import { useState } from "react";
import styles from "./ForgotPasswordPage.module.scss";

type ForgotPasswordResponse = {
  message?: string;
  error?: string;
};

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: { preventDefault(): void }) {
    event.preventDefault();
    setLoading(true);

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data: ForgotPasswordResponse = await res.json();
    setLoading(false);

    setMsg(data.message || data.error || "");
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h2 className={styles.title}>Forgot Password</h2>

        <form onSubmit={submit} className={styles.form}>
          {msg && <div className={styles.notice}>{msg}</div>}

          <input
            className={styles.input}
            placeholder="Email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <button className={styles.button} disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      </div>
    </div>
  );
}
