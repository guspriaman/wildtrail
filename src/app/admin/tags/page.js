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

  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const limit = 10;

  // Debounce search input agar tidak fetch tiap ketikan
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset page saat search berubah
    }, 500); // delay 500ms

    return () => clearTimeout(handler);
  }, [search]);

  // Load tags dari API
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

        <a href="/admin/tags/create" className={styles.btnCreate}>
          + Tambah Tag
        </a>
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
                    <a
                      href={`/admin/tags/edit/${tag.id}`}
                      className={styles.btnEdit}
                    >
                      Edit
                    </a>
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

      {/* Modal */}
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

      {/* Popup success */}
      {showSuccess && (
        <div className={styles.successPopup}>Tag berhasil dihapus!</div>
      )}
    </div>
  );
}
