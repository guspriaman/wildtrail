"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import styles from "./ResetPasswordPage.module.scss";

type ResetPasswordResponse = {
  error?: string;
};

export default function ResetPasswordPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(event: { preventDefault(): void }) {
    event.preventDefault();
    setLoading(true);

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data: ResetPasswordResponse = await res.json();
    setLoading(false);

    if (res.ok) {
      setMsg("Password berhasil diubah");
      setTimeout(() => router.push("/login"), 1500);
    } else {
      setMsg(data.error || "Reset gagal");
    }
  }

  if (!token) return <p className={styles.invalid}>Token tidak valid</p>;

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h2 className={styles.title}>Reset Password</h2>

        <form onSubmit={submit} className={styles.form}>
          <div className={styles.passwordWrapper}>
            <input
              type={show ? "text" : "password"}
              placeholder="Password baru"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className={styles.input}
            />

            <span className={styles.eye} onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </span>
          </div>

          <button disabled={loading} className={styles.button}>
            {loading ? "Saving..." : "Reset Password"}
          </button>

          {msg && <p className={styles.message}>{msg}</p>}
        </form>
      </div>
    </div>
  );
}
