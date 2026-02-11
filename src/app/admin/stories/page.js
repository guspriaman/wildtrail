"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./stories.module.scss";
import Toast from "@/src/components/Toast/Toast";

export default function StoriesPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  /* ================= PAGINATION ================= */

  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  function normalizeStatus(item) {
    return item?.status ? item.status.toLowerCase() : "draft";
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

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    async function loadStories() {
      try {
        const res = await fetch("/api/stories");
        const data = await res.json();
        setStories(data || []);
      } catch (err) {
        console.error(err);
        setToast({ type: "error", message: "Gagal load stories" });
      } finally {
        setLoading(false);
      }
    }

    loadStories();
  }, []);

  /* ================= DELETE ================= */

  async function handleDelete(id) {
    const yes = confirm("Yakin ingin menghapus story ini?");
    if (!yes) return;

    try {
      const res = await fetch(`/api/stories/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Gagal menghapus story",
        });
        return;
      }

      setStories((prev) => prev.filter((s) => s.id !== id));

      setToast({
        type: "success",
        message: "Story berhasil dihapus",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: "Server error",
      });
    }
  }

  /* ================= PAGINATION ================= */

  const totalPages = Math.ceil(stories.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const currentStories = stories.slice(startIndex, startIndex + perPage);

  if (loading) return <p className={styles.loading}>Loading...</p>;

  return (
    <div className={styles.container}>
      {/* ================= HEADER ================= */}
      <div className={styles.headerRow}>
        <h1>Stories</h1>

        <Link href="/admin/stories/create">
          <button className={styles.createBtn}>+ Create New Story</button>
        </Link>
      </div>

      {/* ================= TABLE ================= */}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>Preview</th>
              <th>Title</th>
              <th>Type</th>
              <th>Content</th>
              <th>Status</th>
              <th>Publish At</th>
              <th>Date</th>
              <th style={{ width: 150 }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentStories.length ? (
              currentStories.map((story, index) => {
                const status = normalizeStatus(story);

                return (
                  <tr key={story.id}>
                    <td>{startIndex + index + 1}</td>

                    {/* PREVIEW */}
                    <td>
                      {story.type === "media" && story.featured_media?.url ? (
                        story.featured_media.type === "video" ? (
                          <video
                            src={story.featured_media.url}
                            className={styles.thumb}
                          />
                        ) : (
                          <img
                            src={story.featured_media.url}
                            className={styles.thumb}
                            alt={story.title}
                          />
                        )
                      ) : (
                        <span className={styles.embedBadge}>Embed</span>
                      )}
                    </td>

                    <td>{story.title}</td>

                    <td>
                      <span className={styles.typeBadge}>{story.type}</span>
                    </td>

                    <td>
                      {story.type === "media"
                        ? story.featured_media?.url
                        : story.embed_url}
                    </td>

                    <td>
                      <span className={`${styles.status} ${styles[status]}`}>
                        {status}
                      </span>
                    </td>

                    <td>
                      {status === "scheduled"
                        ? formatDate(story.publish_at)
                        : "-"}
                    </td>

                    <td>{formatDate(story.updated_at || story.created_at)}</td>

                    <td className={styles.actionCol}>
                      <Link href={`/stories/${story.slug}`} target="_blank">
                        <button className={styles.viewBtn}>View</button>
                      </Link>

                      <Link href={`/admin/stories/edit/${story.id}`}>
                        <button className={styles.editBtn}>Edit</button>
                      </Link>

                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(story.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className={styles.emptyState}>
                  Belum ada story.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= PAGINATION ================= */}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={currentPage === i + 1 ? styles.activePage : ""}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* ================= TOAST ================= */}

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
