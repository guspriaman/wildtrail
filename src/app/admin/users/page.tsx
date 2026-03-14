"use client";

import { useEffect, useState } from "react";
import styles from "./UsersPage.module.scss";
import type { FormEvent } from "react";
import type { ApiErrorResponse, ApiMessageResponse, UsersListResponse } from "@/src/types/api";
import type { AuthRole } from "@/src/types/auth";
import type { AuthUser } from "@/src/types/user";

interface UserFormState {
  name: string;
  email: string;
  password: string;
  role: AuthRole;
}

type EditUserState = Omit<UserFormState, "password">;

const EMPTY_CREATE_FORM: UserFormState = {
  name: "",
  email: "",
  password: "",
  role: "karyawan",
};

const EMPTY_EDIT_FORM: EditUserState = {
  name: "",
  email: "",
  role: "karyawan",
};

async function parseJson<T>(response: Response): Promise<T> {
  return response.json() as Promise<T>;
}

export default function UsersPage() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [showEdit, setShowEdit] = useState(false);
  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [editForm, setEditForm] = useState<EditUserState>(EMPTY_EDIT_FORM);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<UserFormState>(EMPTY_CREATE_FORM);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const res = await fetch("/api/users");
        const data = await parseJson<UsersListResponse | ApiErrorResponse>(res);

        if (!active) {
          return;
        }

        if (res.ok && "users" in data) {
          setUsers(data.users);
          return;
        }

        console.error("Fetch users error:", "error" in data ? data.error : "Unknown error");
      } catch (err) {
        if (active) {
          console.error("Fetch users error:", err);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadUsers();

    return () => {
      active = false;
    };
  }, []);

  async function refreshUsers() {
    const res = await fetch("/api/users");
    const data = await parseJson<UsersListResponse | ApiErrorResponse>(res);

    if (!res.ok || !("users" in data)) {
      throw new Error("error" in data ? data.error : "Gagal mengambil data user");
    }

    setUsers(data.users);
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Yakin hapus user ini?")) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });

      if (res.ok) {
        setUsers((prev) => prev.filter((user) => user.id !== id));
        return;
      }

      const data = await parseJson<ApiErrorResponse>(res);
      window.alert(data.error || "Gagal menghapus user");
    } catch (err) {
      console.error(err);
    }
  }

  function openEdit(user: AuthUser) {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
    });
    setShowEdit(true);
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingUser) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((user) =>
            user.id === editingUser.id ? { ...user, ...editForm } : user
          )
        );
        closeEdit();
        return;
      }

      const data = await parseJson<ApiErrorResponse>(res);
      window.alert(data.error || "Gagal update user");
    } catch (err) {
      console.error(err);
    }
  }

  function closeEdit() {
    setShowEdit(false);
    setEditingUser(null);
    setEditForm(EMPTY_EDIT_FORM);
  }

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });

      const data = await parseJson<ApiMessageResponse | ApiErrorResponse>(res);

      if (res.ok) {
        window.alert("User berhasil dibuat");
        await refreshUsers();
        closeCreate();
        return;
      }

      window.alert("error" in data ? data.error : "Gagal membuat user");
    } catch (err) {
      console.error("Error saat register:", err);
      window.alert("Terjadi kesalahan saat registrasi");
    } finally {
      setCreating(false);
    }
  }

  function closeCreate() {
    setShowCreate(false);
    setCreateForm(EMPTY_CREATE_FORM);
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Users</h2>
        <button className={styles.addBtn} onClick={() => setShowCreate(true)}>
          Add New User
        </button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nama</th>
            <th>Email</th>
            <th>Role</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={5}>Tidak ada user</td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td className={styles.actions}>
                  <button className={styles.editBtn} onClick={() => openEdit(user)}>
                    Edit
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => void handleDelete(user.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {showEdit && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Edit User</h3>

            <form onSubmit={handleEditSubmit}>
              <div className={styles.formGroup}>
                <label>Nama</label>
                <input
                  value={editForm.name}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, email: event.target.value }))
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Role</label>
                <select
                  value={editForm.role}
                  onChange={(event) =>
                    setEditForm((prev) => ({
                      ...prev,
                      role: event.target.value as AuthRole,
                    }))
                  }
                >
                  <option value="karyawan">Karyawan</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className={styles.modalActions}>
                <button className={styles.saveBtn}>Simpan</button>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closeEdit}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCreate && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Buat User Baru</h3>

            <form onSubmit={handleCreateSubmit}>
              <div className={styles.formGroup}>
                <label>Nama</label>
                <input
                  value={createForm.name}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, email: event.target.value }))
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Password</label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      password: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Role</label>
                <select
                  value={createForm.role}
                  onChange={(event) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      role: event.target.value as AuthRole,
                    }))
                  }
                >
                  <option value="karyawan">Karyawan</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className={styles.modalActions}>
                <button className={styles.saveBtn}>
                  {creating ? "Membuat..." : "Buat"}
                </button>

                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closeCreate}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
