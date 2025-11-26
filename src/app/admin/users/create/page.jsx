"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./CreateUserPage.module.scss";

export default function CreateUserPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("karyawan");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const payload = { name, email, password, role };
    console.log("Payload dikirim ke /api/auth/register:", payload);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Response data:", data);

      setLoading(false);

      if (res.ok) {
        alert("User berhasil dibuat");
        router.push("/admin/users");
      } else {
        alert(data.error || "Gagal membuat user");
      }
    } catch (err) {
      console.error("Error saat register:", err);
      setLoading(false);
      alert("Terjadi kesalahan saat registrasi, cek console untuk detail");
    }
  }

  return (
    <div className={styles.container}>
      <h2>Buat User Baru</h2>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama" required />
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="karyawan">Karyawan</option>
          <option value="admin">Admin</option>
        </select>
        <button disabled={loading}>{loading ? "Membuat..." : "Buat User"}</button>
      </form>
    </div>
  );
}
