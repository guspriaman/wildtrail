"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./AdminDashboard.module.scss";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        if (!data.user) {
          router.push("/admin/login");
          return;
        }
        setUser(data.user);
      })
      .catch(() => router.push("/admin/login"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Memuat...</div>;
  if (!user) return null;

  return (
    <div className={styles.container}>
      <h1>Selamat Datang, {user.name}</h1>
      <p>Role: {user.role}</p>

      <div className={styles.menu}>
        {user.role === "admin" && (
          <>
            <button onClick={() => router.push("/admin/users")}>Kelola Users</button>
            <button onClick={() => router.push("/admin/posts")}>Kelola Posts</button>
            <button onClick={() => router.push("/admin/categories")}>Kelola Categories</button>
          </>
        )}

        {user.role === "karyawan" && (
          <>
            <button onClick={() => router.push("/admin/posts")}>Kelola Posts</button>
          </>
        )}
      </div>
    </div>
  );
}
