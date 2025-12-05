'use client';

import { useEffect, useState } from "react";
import styles from "./TagsList.module.scss";

export default function TagsList({ apiEndpoint = "/api/tags" }) {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");

  // ================= Load tags =================
  async function loadTags(currentPage = 1, searchTerm = "") {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit,
        search: searchTerm,
      });
      const res = await fetch(`${apiEndpoint}?${queryParams.toString()}`);
      const json = await res.json();
      setTags(Array.isArray(json.data) ? json.data : []);
      setTotalPages(json.pagination?.totalPages || 1);
      setPage(json.pagination?.page || 1);
    } catch (err) {
      console.error("Gagal load tags:", err);
      setTags([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTags(page, search);
  }, [page, search]);

  return (
    <section className={styles.tagsList}>
      <div className={styles.header}>
        <h2>Tags</h2>
        <input
          type="text"
          placeholder="Cari tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className={styles.loading}>Memuat tags...</p>
      ) : tags.length === 0 ? (
        <p className={styles.empty}>Tidak ada tags.</p>
      ) : (
        <ul className={styles.tagItems}>
          {tags.map((tag) => (
            <li key={tag.id || tag.slug || Math.random()}>
              <span className={styles.tagName}>{tag.name || "Unnamed"}</span>
              <span className={styles.tagType}>
                [{tag.type || "topic"}]
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      <div className={styles.pagination}>
        <button
          disabled={page <= 1}
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
        >
          Prev
        </button>
        <span>
          {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
        >
          Next
        </button>
      </div>
    </section>
  );
}
