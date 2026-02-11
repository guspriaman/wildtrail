'use client';

import { useEffect, useState } from "react";
import styles from "./tagsList.module.scss";

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(""); // search delay
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState("topic");

  const [createModal, setCreateModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("topic");

  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const limit = 10;

  // ====================== EDIT TAG ======================
  const openEdit = (tag) => {
    setEditId(tag.id);
    setEditName(tag.name);
    setEditType(tag.type);
    setEditModal(true);
  };

  const submitEdit = async () => {
    const res = await fetch(`/api/tags/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        type: editType,
      }),
    });

    if (!res.ok) return alert("Gagal update");

    setEditModal(false);
    loadTags();
  };

  // ====================== CREATE TAG ======================
  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, type: newType }),
      });

      if (!res.ok) throw new Error("Gagal menambahkan tag");

      setCreateModal(false);
      setNewName("");
      setNewType("topic");
      loadTags();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menambahkan tag.");
    }
  };

  // ====================== DELETE TAG ======================
  async function confirmDelete() {
    try {
      const res = await fetch(`/api/tags/${deleteId}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Gagal menghapus tag!");
        setShowModal(false);
        return;
      }
      setShowModal(false);
      setShowSuccess(true);
      loadTags();
      setTimeout(() => setShowSuccess(false), 1500);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menghapus tag.");
      setShowModal(false);
    }
  }

  // ====================== DEBOUNCE SEARCH ======================
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);

    return () => clearTimeout(handler);
  }, [search]);

  // ====================== LOAD TAGS ======================
  async function loadTags() {
    try {
      setLoading(true);
      const query = new URLSearchParams({ page, limit });
      if (debouncedSearch) query.append("search", debouncedSearch);

      const res = await fetch(`/api/tags?${query.toString()}`);
      const data = await res.json();

      setTags(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      console.error("Gagal memuat tags:", error);
      setTags([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTags();
  }, [page, debouncedSearch]);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Daftar Tags</h1>

      <div className={styles.headerRow}>
        <input
          type="text"
          placeholder="Search tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />

        <button
          className={styles.btnCreate}
          onClick={() => setCreateModal(true)}
        >
          + Tambah Tag
        </button>
      </div>

      <div className={styles.tableWrapper}>
        {loading ? (
          <p className={styles.empty}>Memuat data...</p>
        ) : tags.length === 0 ? (
          <p className={styles.empty}>Tidak ada tag.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>No</th>
                <th>ID</th>
                <th>Nama Tag</th>
                <th>Tipe</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tags.map((tag, index) => (
                <tr key={tag.id}>
                  <td>{(page - 1) * limit + index + 1}</td>
                  <td>{tag.id}</td>
                  <td>{tag.name}</td>
                  <td>{tag.type}</td>
                  <td>
                    <button
                      onClick={() => openEdit(tag)}
                      className={styles.btnEdit}
                    >
                      Edit
                    </button>

                    <button
                      className={styles.btnDelete}
                      onClick={() => {
                        setDeleteId(tag.id);
                        setShowModal(true);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>
        <span>
          Page {pagination.page} / {pagination.totalPages}
        </span>
        <button
          disabled={page >= pagination.totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>

      {/* ================== DELETE MODAL ================== */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Hapus Tag?</h3>
            <p>Data tidak bisa dikembalikan setelah dihapus.</p>
            <div className={styles.modalButtons}>
              <button
                className={styles.cancel}
                onClick={() => setShowModal(false)}
              >
                Batal
              </button>
              <button className={styles.confirm} onClick={confirmDelete}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================== EDIT MODAL ================== */}
      {editModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.editModal}>
            <h3>Edit Tag</h3>

            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Nama tag"
            />

            <select
              value={editType}
              onChange={(e) => setEditType(e.target.value)}
            >
              <option value="topic">Topic</option>
              <option value="location">Location</option>
              <option value="season">Season</option>
            </select>

            <div className={styles.modalButtons}>
              <button
                className={styles.cancel}
                onClick={() => setEditModal(false)}
              >
                Batal
              </button>

              <button className={styles.confirm} onClick={submitEdit}>
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================== CREATE MODAL ================== */}
      {createModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.editModal}>
            <h3>Tambah Tag Baru</h3>

            <input
              type="text"
              placeholder="Masukkan nama tag"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />

            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
            >
              <option value="topic">Topic</option>
              <option value="location">Location</option>
              <option value="season">Season</option>
            </select>

            <div className={styles.modalButtons}>
              <button
                className={styles.cancel}
                onClick={() => setCreateModal(false)}
              >
                Batal
              </button>

              <button className={styles.confirm} onClick={handleCreate}>
                Tambah Tag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================== SUCCESS POPUP ================== */}
      {showSuccess && (
        <div className={styles.successPopup}>Berhasil!</div>
      )}
    </div>
  );
}
