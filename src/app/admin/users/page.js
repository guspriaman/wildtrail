"use client";

import { useEffect, useState } from "react";
import styles from "./UsersPage.module.scss";

export default function UsersPage() {
  /* =====================
      STATES
  ====================== */

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit modal
  const [showEdit, setShowEdit] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("karyawan");

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("karyawan");
  const [creating, setCreating] = useState(false);

  /* =====================
      FETCH USERS
  ====================== */

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data.users || []);
    } catch (err) {
      console.error("Fetch users error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* =====================
      DELETE USER
  ====================== */

  const handleDelete = async (id) => {
    if (!confirm("Yakin hapus user ini?")) return;

    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });

      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
      } else {
        alert("Gagal menghapus user");
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* =====================
      EDIT USER
  ====================== */

  const openEdit = (user) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          email: editEmail,
          role: editRole,
        }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === editingUser.id
              ? { ...u, name: editName, email: editEmail, role: editRole }
              : u
          )
        );

        closeEdit();
      } else {
        alert("Gagal update user");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const closeEdit = () => {
    setShowEdit(false);
    setEditingUser(null);
  };

  /* =====================
      CREATE USER
  ====================== */

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);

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

      if (res.ok) {
        alert("User berhasil dibuat");

        /*
          Jangan asumsi data.user selalu ada
          safer: reload list dari API
        */

        await loadUsers();

        closeCreate();
      } else {
        alert(data.error || "Gagal membuat user");
      }
    } catch (err) {
      console.error("Error saat register:", err);
      alert("Terjadi kesalahan saat registrasi");
    } finally {
      setCreating(false);
    }
  };

  const closeCreate = () => {
    setShowCreate(false);
    setName("");
    setEmail("");
    setPassword("");
    setRole("karyawan");
  };

  /* =====================
      RENDER
  ====================== */

  if (loading) return <p>Loading...</p>;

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
                  <button
                    className={styles.editBtn}
                    onClick={() => openEdit(user)}
                  >
                    Edit
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(user.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* EDIT MODAL */}
      {showEdit && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Edit User</h3>

            <form onSubmit={handleEditSubmit}>
              <div className={styles.formGroup}>
                <label>Nama</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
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

      {/* CREATE MODAL */}
      {showCreate && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Buat User Baru</h3>

            <form onSubmit={handleCreateSubmit}>
              <div className={styles.formGroup}>
                <label>Nama</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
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
