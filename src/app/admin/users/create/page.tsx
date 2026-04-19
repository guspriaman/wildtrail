"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import styles from "./CreateUserPage.module.scss";
import type { FormEvent } from "react";
import type { ApiErrorResponse, ApiMessageResponse } from "@/src/types/api";
import type { AuthRole } from "@/src/types/auth";

interface CreateUserBody {
  name: string;
  email: string;
  password: string;
  role: AuthRole;
}

async function parseJson<T>(response: Response): Promise<T> {
  return response.json() as Promise<T>;
}

export default function CreateUserPage() {
  const router = useRouter();
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState<CreateUserBody>({
    name: "",
    email: "",
    password: "",
    role: "karyawan",
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await parseJson<ApiMessageResponse | ApiErrorResponse>(res);

      if (res.ok) {
        setToast({ type: "success", message: "User berhasil dibuat." });
        window.setTimeout(() => router.push("/admin/users"), 700);
        return;
      }

      setToast({
        type: "error",
        message: "error" in data ? data.error : "Gagal membuat user",
      });
    } catch (err) {
      console.error("Error saat register:", err);
      setToast({
        type: "error",
        message: "Terjadi kesalahan saat registrasi",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Administration</span>
          <h1>Create User</h1>
          <p>Buat akun admin atau karyawan baru untuk workspace editorial.</p>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span>Default Role</span>
          <strong>Karyawan</strong>
        </div>
        <div className={styles.summaryCard}>
          <span>Access Scope</span>
          <strong>CMS Workspace</strong>
        </div>
        <div className={styles.summaryCard}>
          <span>Security Note</span>
          <strong>Password dibagikan manual</strong>
        </div>
      </div>

      <form className={styles.formCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <label>
            <span>Full Name</span>
            <input
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              placeholder="Nama lengkap"
              required
            />
          </label>

          <label>
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, email: event.target.value }))
              }
              placeholder="nama@domain.com"
              required
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, password: event.target.value }))
              }
              placeholder="Minimal gunakan password internal yang aman"
              required
            />
          </label>

          <label>
            <span>Role</span>
            <select
              value={form.role}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  role: event.target.value as AuthRole,
                }))
              }
            >
              <option value="karyawan">Karyawan</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>

        <div className={styles.noteCard}>
          <strong>Catatan akses</strong>
          <p>
            Gunakan role <b>admin</b> hanya untuk pengguna yang mengelola user, taxonomy,
            dan konfigurasi CMS. Editor operasional lebih aman memakai role karyawan.
          </p>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => router.push("/admin/users")}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Creating..." : "Create User"}
          </Button>
        </div>
      </form>

      {toast ? (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      ) : null}
    </div>
  );
}
