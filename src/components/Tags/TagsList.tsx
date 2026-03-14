"use client";

import { useEffect, useState } from "react";
import styles from "./TagsList.module.scss";
import type { Tag } from "@/src/types/content";
import type { TagsListResponse } from "@/src/types/api";

interface TagsListProps {
  apiEndpoint?: string;
}

export default function TagsList({
  apiEndpoint = "/api/tags",
}: TagsListProps) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function syncTags() {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          search,
        });
        const res = await fetch(`${apiEndpoint}?${queryParams.toString()}`);
        const json: TagsListResponse = await res.json();

        if (!active) return;
        setTags(Array.isArray(json.data) ? json.data : []);
        setTotalPages(json.pagination?.totalPages || 1);
        setPage(json.pagination?.page || 1);
      } catch (error) {
        console.error("Gagal load tags:", error);
        if (!active) return;
        setTags([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void syncTags();

    return () => {
      active = false;
    };
  }, [apiEndpoint, limit, page, search]);

  return (
    <section className={styles.tagsList}>
      <div className={styles.header}>
        <h2>Tags</h2>
        <input
          type="text"
          placeholder="Cari tag..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading ? (
        <p className={styles.loading}>Memuat tags...</p>
      ) : tags.length === 0 ? (
        <p className={styles.empty}>Tidak ada tags.</p>
      ) : (
        <ul className={styles.tagItems}>
          {tags.map((tag) => (
            <li key={tag.id || tag.slug}>
              <span className={styles.tagName}>{tag.name || "Unnamed"}</span>
              <span className={styles.tagType}>[{tag.type || "topic"}]</span>
            </li>
          ))}
        </ul>
      )}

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
