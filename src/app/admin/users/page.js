"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./UsersPage.module.scss";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("karyawan");

  // Fetch users dari API
  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch("/api/users");
        const data = await res.json();
        setUsers(data.users || []);
      } catch (err) {
        console.error("Gagal mengambil data users", err);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  // DELETE user
  const handleDelete = async (id) => {
    if (!confirm("Apakah yakin ingin menghapus user ini?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id));
        alert("User berhasil dihapus");
      } else {
        alert(data.error || "Gagal menghapus user");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // Open modal untuk edit
  const handleEditClick = (user) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setShowModal(true);
  };

  // Submit edit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, email: editEmail, role: editRole }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(users.map(u => (u.id === editingUser.id ? { ...u, name: editName, email: editEmail, role: editRole } : u)));
        setShowModal(false);
        alert("User berhasil diperbarui");
      } else {
        alert(data.error || "Gagal memperbarui user");
      }
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Users</h2>
        <Link href="/admin/users/create" className={styles.addBtn}>
          Add New User
        </Link>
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
            users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td className={styles.actions}>
                  <button className={styles.editBtn} onClick={() => handleEditClick(user)}>Edit</button>
                  <button className={styles.deleteBtn} onClick={() => handleDelete(user.id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* POPUP MODAL EDIT */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Edit User</h3>
            <form onSubmit={handleEditSubmit}>
              <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Nama" required />
              <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="Email" required />
              <select value={editRole} onChange={e => setEditRole(e.target.value)}>
                <option value="karyawan">Karyawan</option>
                <option value="admin">Admin</option>
              </select>
              <div className={styles.modalActions}>
                <button type="submit" className={styles.saveBtn}>Simpan</button>
                <button type="button" className={styles.cancelBtn} onClick={() => setShowModal(false)}>Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
