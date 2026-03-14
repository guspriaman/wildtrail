"use client";

import { useEffect, useState } from "react";
import styles from "./AdminLikes.module.scss";
import type { LikeSummaryRow } from "@/src/types/content";

export default function AdminLikes() {
  const [data, setData] = useState<LikeSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = 10;

  useEffect(() => {
    let active = true;

    async function loadSummary() {
      try {
        const res = await fetch("/api/likes/summary");
        const json: LikeSummaryRow[] = await res.json();
        if (!active) return;
        setData(Array.isArray(json) ? json : []);
      } catch (error) {
        console.error("Error load likes summary:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSummary();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className={styles.loading}>Memuat data likes summary...</p>;
  }

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Admin: Summary Likes Post</h1>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>ID</th>
              <th>Judul</th>
              <th className={styles.center}>Total Likes</th>
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles.empty}>
                  Tidak ada data.
                </td>
              </tr>
            ) : (
              paginatedData.map((post, index) => (
                <tr key={post.id}>
                  <td>{(currentPage - 1) * rowsPerPage + index + 1}</td>
                  <td>{post.id}</td>
                  <td className={styles.titleCell}>{post.title}</td>
                  <td className={styles.likes}>{post.total_likes}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((page) => page - 1)}
        >
          Prev
        </button>

        <p>
          Halaman <strong>{currentPage}</strong> dari{" "}
          <strong>{totalPages}</strong>
        </p>

        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((page) => page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
