"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import styles from "./UsersPage.module.scss";
import type { FormEvent } from "react";
import type {
  ApiErrorResponse,
  ApiMessageResponse,
  UsersListResponse,
} from "@/src/types/api";
import type { AuthRole } from "@/src/types/auth";
import type { AuthUser } from "@/src/types/user";

interface UserFormState {
  name: string;
  email: string;
  password: string;
  role: AuthRole;
}

type EditUserState = Omit<UserFormState, "password">;
type RoleFilter = "all" | AuthRole;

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
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  const [showEdit, setShowEdit] = useState(false);
  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [editForm, setEditForm] = useState<EditUserState>(EMPTY_EDIT_FORM);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<UserFormState>(EMPTY_CREATE_FORM);
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AuthUser | null>(null);

  function showSuccess(message: string) {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 1800);
  }

  function showError(message: string) {
    setErrorMessage(message);
  }

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const res = await fetch("/api/users");
        const data = await parseJson<UsersListResponse | ApiErrorResponse>(res);

        if (!active) return;

        if (res.ok && "users" in data) {
          setUsers(data.users);
          return;
        }

        console.error(
          "Fetch users error:",
          "error" in data ? data.error : "Unknown error"
        );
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
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });

      if (res.ok) {
        setUsers((prev) => prev.filter((user) => user.id !== id));
        setDeleteTarget(null);
        showSuccess("User berhasil dihapus.");
        return;
      }

      const data = await parseJson<ApiErrorResponse>(res);
      showError(data.error || "Gagal menghapus user");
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
        showSuccess("User berhasil diperbarui.");
        return;
      }

      const data = await parseJson<ApiErrorResponse>(res);
      showError(data.error || "Gagal update user");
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
        await refreshUsers();
        closeCreate();
        showSuccess("User baru berhasil dibuat.");
        return;
      }

      showError("error" in data ? data.error : "Gagal membuat user");
    } catch (err) {
      console.error("Error saat register:", err);
      showError("Terjadi kesalahan saat registrasi");
    } finally {
      setCreating(false);
    }
  }

  function closeCreate() {
    setShowCreate(false);
    setCreateForm(EMPTY_CREATE_FORM);
  }

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesRole = roleFilter === "all" ? true : user.role === roleFilter;
      const haystack = `${user.name} ${user.email} ${user.role}`.toLowerCase();
      const matchesQuery = haystack.includes(query.trim().toLowerCase());
      return matchesRole && matchesQuery;
    });
  }, [query, roleFilter, users]);

  const stats = useMemo(
    () => [
      { label: "Total Users", value: users.length },
      { label: "Admins", value: users.filter((user) => user.role === "admin").length },
      {
        label: "Karyawan",
        value: users.filter((user) => user.role === "karyawan").length,
      },
      {
        label: "Visible Results",
        value: filteredUsers.length,
      },
    ],
    [filteredUsers.length, users]
  );

  if (loading) {
    return <div className={styles.emptyState}>Loading users...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Administration</span>
          <h1>Users</h1>
          <p>Kelola akun admin dan tim editorial dari satu control surface yang rapi.</p>
        </div>

        <div className={styles.headerActions}>
          <Link href="/admin/users/create" className={styles.secondaryAction}>
            Open Create Page
          </Link>
          <Button variant="primary" onClick={() => setShowCreate(true)}>
            Add New User
          </Button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((item) => (
          <div key={item.label} className={styles.statCard}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.toolbar}>
        <input
          placeholder="Cari nama, email, atau role"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <div className={styles.filterTabs}>
          {(["all", "admin", "karyawan"] as RoleFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={roleFilter === item ? styles.filterActive : ""}
              onClick={() => setRoleFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Role</th>
              <th>Access</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyState}>
                  Tidak ada user yang cocok.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td>
                    <div className={styles.primaryCell}>
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                  </td>
                  <td>
                    <span
                      className={
                        user.role === "admin" ? styles.roleAdmin : styles.roleStaff
                      }
                    >
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <div className={styles.accessCell}>
                      <strong>
                        {user.role === "admin" ? "Full administration" : "Editorial workspace"}
                      </strong>
                      <span>
                        {user.role === "admin"
                          ? "User, taxonomy, content, and CMS control"
                          : "Content creation and routine publishing"}
                      </span>
                    </div>
                  </td>
                  <td className={styles.actions}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(user)}
                      className={styles.iconButton}
                      title="Edit"
                      ariaLabel={`Edit ${user.name}`}
                    >
                      <FiEdit2 />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteTarget(user)}
                      className={styles.iconButton}
                      title="Delete"
                      ariaLabel={`Delete ${user.name}`}
                    >
                      <FiTrash2 />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showEdit ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Update User</span>
                <h3>Edit User</h3>
              </div>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className={styles.formGrid}>
                <label>
                  <span>Name</span>
                  <input
                    value={editForm.name}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    required
                  />
                </label>

                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, email: event.target.value }))
                    }
                    required
                  />
                </label>

                <label className={styles.fullWidth}>
                  <span>Role</span>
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
                </label>
              </div>

              <div className={styles.noteCard}>
                <strong>Access note</strong>
                <p>
                  Gunakan role admin hanya untuk operator yang memang perlu mengelola
                  pengguna, taxonomy, dan kontrol penuh CMS.
                </p>
              </div>

              <div className={styles.modalActions}>
                <Button variant="secondary" onClick={closeEdit}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {showCreate ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>New User</span>
                <h3>Create User</h3>
              </div>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className={styles.formGrid}>
                <label>
                  <span>Name</span>
                  <input
                    value={createForm.name}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    required
                  />
                </label>

                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, email: event.target.value }))
                    }
                    required
                  />
                </label>

                <label>
                  <span>Password</span>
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
                </label>

                <label>
                  <span>Role</span>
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
                </label>
              </div>

              <div className={styles.noteCard}>
                <strong>Onboarding note</strong>
                <p>
                  Setelah akun dibuat, pastikan kredensial disampaikan lewat jalur aman
                  dan role sudah sesuai dengan kebutuhan kerja pengguna.
                </p>
              </div>

              <div className={styles.modalActions}>
                <Button variant="secondary" onClick={closeCreate}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={creating}>
                  {creating ? "Creating..." : "Create User"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Delete User</span>
                <h3>Hapus &quot;{deleteTarget.name}&quot;?</h3>
              </div>
            </div>

            <div className={styles.noteCard}>
              <strong>Konfirmasi penghapusan</strong>
              <p>
                User dengan email {deleteTarget.email} akan dihapus dari workspace
                admin. Pastikan akun ini memang tidak lagi dibutuhkan.
              </p>
            </div>

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleDelete(deleteTarget.id)}>
                Delete User
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {successMessage ? <div className={styles.successPopup}>{successMessage}</div> : null}
      {errorMessage ? (
        <Toast type="error" message={errorMessage} onClose={() => setErrorMessage("")} />
      ) : null}
    </div>
  );
}
