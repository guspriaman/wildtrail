"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
        window.alert("User berhasil dibuat");
        router.push("/admin/users");
        return;
      }

      window.alert("error" in data ? data.error : "Gagal membuat user");
    } catch (err) {
      console.error("Error saat register:", err);
      window.alert("Terjadi kesalahan saat registrasi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <h2>Buat User Baru</h2>
      <form onSubmit={handleSubmit}>
        <input
          value={form.name}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, name: event.target.value }))
          }
          placeholder="Nama"
          required
        />
        <input
          type="email"
          value={form.email}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, email: event.target.value }))
          }
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={form.password}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, password: event.target.value }))
          }
          placeholder="Password"
          required
        />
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
        <button disabled={loading}>{loading ? "Membuat..." : "Buat User"}</button>
      </form>
    </div>
  );
}
