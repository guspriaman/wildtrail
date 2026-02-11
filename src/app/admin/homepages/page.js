"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./homepages.module.scss";

export default function HomepagesPage() {
  const [homepages, setHomepages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  function normalizeStatus(item) {
    if (!item?.status) return "draft";
    return item.status.toLowerCase();
  }

  function formatDate(date) {
    if (!date) return "-";

    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  useEffect(() => {
    async function loadHomepages() {
      try {
        const res = await fetch("/api/homepages");
        const data = await res.json();
        setHomepages(data || []);
      } catch (error) {
        console.error("Error load homepages:", error);
      }
      setLoading(false);
    }

    loadHomepages();
  }, []);

  // DELETE HOMEPAGE
  async function handleDelete(id) {
    const yes = confirm("Yakin ingin menghapus homepage ini?");
    if (!yes) return;

    try {
      const res = await fetch(`/api/homepages/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Gagal menghapus");
        return;
      }

      setHomepages((prev) => prev.filter((h) => h.id !== id));
      alert("Homepage berhasil dihapus");
    } catch (error) {
      alert("Terjadi kesalahan koneksi");
    }
  }

  // ================= Pagination =================
  const totalPages = Math.ceil(homepages.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const currentData = homepages.slice(startIndex, startIndex + perPage);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  if (loading) return <p className={styles.loading}>Loading...</p>;

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.headerRow}>
        <h1>Homepages</h1>
        <Link href="/admin/homepages/create">
          <button className={styles.createBtn}>+ Create Homepage</button>
        </Link>
      </div>

      {/* TABLE */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>Featured</th>
              <th>Title</th>
              <th>Title Link</th>
              <th>Status</th>
              <th>Publish At</th>
              <th>Date</th>
              <th style={{ width: "160px" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentData.length > 0 ? (
              currentData.map((item, index) => (
                <tr key={item.id}>
                  <td>{startIndex + index + 1}</td>

                  {/* IMAGE */}
                  <td>
                    {item.featured_image ? (
                      <img
                        src={item.featured_image}
                        alt={item.title}
                        className={styles.thumb}
                      />
                    ) : (
                      <span className={styles.noImage}>No Image</span>
                    )}
                  </td>

                  <td>{item.title}</td>
                  <td>{item.title_link}</td>

                  {/* STATUS */}
                  <td>
                    <span
                      className={`${styles.status} ${
                        styles[normalizeStatus(item)]
                      }`}
                    >
                      {normalizeStatus(item)}
                    </span>
                  </td>

                  {/* PUBLISH AT */}
                  <td>
                    {normalizeStatus(item) === "scheduled"
                      ? formatDate(item.publish_at)
                      : "-"}
                  </td>

                  {/* DATE */}
                  <td>
                    {item.updated_at &&
                    item.updated_at !== item.created_at
                      ? formatDate(item.updated_at)
                      : formatDate(item.created_at)}
                  </td>

                  {/* ACTIONS */}
                  <td className={styles.actionCol}>
                    <Link href="/" target="_blank">
                      <button className={styles.viewBtn}>View</button>
                    </Link>

                    <Link href={`/admin/homepages/edit/${item.id}`}>
                      <button className={styles.editBtn}>Edit</button>
                    </Link>

                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className={styles.emptyState}>
                  Tidak ada homepage.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => goToPage(i + 1)}
              className={currentPage === i + 1 ? styles.activePage : ""}
            >
              {i + 1}
            </button>
          ))}

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
