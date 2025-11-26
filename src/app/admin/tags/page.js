"use client";

import { useEffect, useState } from "react";
import styles from "./tagsList.module.scss";

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  // Popup state
  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  async function loadTags() {
    try {
      setLoading(true);
      const res = await fetch(`/api/tags?page=${page}&limit=10`);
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
  }, [page]);

  /* =======================================
     DELETE TAG (Dengan Modal)
  ======================================= */
  async function confirmDelete() {
    try {
      const res = await fetch(`/api/tags/${deleteId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        setShowModal(false);
        alert("Gagal menghapus tag!");
        return;
      }

      setShowModal(false);
      setShowSuccess(true);

      // Refresh list
      loadTags();

      // Hide success popup after 1.5s
      setTimeout(() => setShowSuccess(false), 1500);
    } catch (error) {
      console.error("Error saat delete:", error);
      alert("Terjadi kesalahan saat menghapus tag.");
      setShowModal(false);
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Daftar Tags</h1>

      <a href="/admin/tags/create" className={styles.btnCreate}>
        + Tambah Tag
      </a>

      <div className={styles.tableWrapper}>
        {loading ? (
          <p className={styles.loading}>Memuat data...</p>
        ) : tags.length === 0 ? (
          <p className={styles.empty}>Belum ada data tag.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Tag</th>
                <th>Tipe</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {tags.map((tag) => (
                <tr key={tag.id}>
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

      {/* MODAL DELETE */}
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

      {/* POPUP SUCCESS */}
      {showSuccess && (
        <div className={styles.successPopup}>
          Tag berhasil dihapus!
        </div>
      )}
    </div>
  );
}
