/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Toast from "@/src/components/Toast/Toast";
import Button from "@/src/components/ui/Button";
import { FiEdit2, FiEye, FiTrash2 } from "react-icons/fi";
import styles from "./StoriesPage.module.scss";
import type { StoryRecord } from "@/src/types/content";

type ToastState = {
  type: "success" | "error";
  message: string;
};

type StoryMedia = {
  url: string;
  type?: string | null;
  alt?: string | null;
};

type StoryFilter = "all" | "draft" | "published" | "scheduled";

function normalizeStatus(item: StoryRecord): "draft" | "published" | "scheduled" {
  const status = item.status?.toLowerCase();
  if (status === "published" || status === "scheduled") {
    return status;
  }
  return "draft";
}

function formatDate(date: string | null | undefined): string {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function getStoryMedia(media: StoryRecord["featured_media"]): StoryMedia | null {
  if (!media || Array.isArray(media) || typeof media !== "object") {
    return null;
  }

  const url = "url" in media ? media.url : null;
  if (typeof url !== "string" || !url) {
    return null;
  }

  return {
    url,
    type: typeof media.type === "string" ? media.type : null,
    alt: typeof media.alt === "string" ? media.alt : null,
  };
}

export default function StoriesPage() {
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StoryFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<StoryRecord | null>(null);

  const perPage = 10;

  useEffect(() => {
    let active = true;

    async function loadStories() {
      try {
        const res = await fetch("/api/stories");
        const data: StoryRecord[] = await res.json();

        if (!active) return;
        setStories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        if (!active) return;
        setToast({ type: "error", message: "Gagal load stories" });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadStories();

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`/api/stories/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Gagal menghapus story",
        });
        return;
      }

      setStories((prev) => prev.filter((story) => story.id !== id));
      setDeleteTarget(null);
      setToast({
        type: "success",
        message: "Story berhasil dihapus",
      });
    } catch {
      setToast({
        type: "error",
        message: "Server error",
      });
    }
  }

  const filteredStories = useMemo(() => {
    return stories.filter((story) => {
      const status = normalizeStatus(story);
      const matchesFilter = filter === "all" ? true : status === filter;
      const haystack =
        `${story.title} ${story.slug} ${story.type} ${story.story_category_name || ""}`.toLowerCase();
      const matchesQuery = haystack.includes(query.trim().toLowerCase());

      return matchesFilter && matchesQuery;
    });
  }, [filter, query, stories]);

  const stats = useMemo(
    () => [
      { label: "Total Stories", value: stories.length },
      {
        label: "Published",
        value: stories.filter((story) => normalizeStatus(story) === "published").length,
      },
      {
        label: "Drafts",
        value: stories.filter((story) => normalizeStatus(story) === "draft").length,
      },
      {
        label: "Scheduled",
        value: stories.filter((story) => normalizeStatus(story) === "scheduled").length,
      },
    ],
    [stories]
  );

  const totalPages = Math.max(1, Math.ceil(filteredStories.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const currentStories = filteredStories.slice(startIndex, startIndex + perPage);

  if (loading) {
    return <div className={styles.emptyState}>Loading stories...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Publishing</span>
          <h1>Stories</h1>
          <p>Kelola story media, embed, kategori visual, dan workflow publish aktif.</p>
        </div>

        <Link href="/admin/stories/create" className={styles.createBtn}>
          Create New Story
        </Link>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((item) => (
          <div key={item.label} className={styles.statCard}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.toolbar}>
        <input
          type="text"
          placeholder="Cari title, slug, category, atau type"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCurrentPage(1);
          }}
        />

        <div className={styles.filterTabs}>
          {(["all", "published", "draft", "scheduled"] as StoryFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? styles.filterActive : ""}
              onClick={() => {
                setFilter(item);
                setCurrentPage(1);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>Preview</th>
              <th>Story</th>
              <th>Type</th>
              <th>Source</th>
              <th>Status</th>
              <th>Publish At</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentStories.length ? (
              currentStories.map((story, index) => {
                const status = normalizeStatus(story);
                const media = getStoryMedia(story.featured_media);

                return (
                  <tr key={story.id}>
                    <td>{startIndex + index + 1}</td>
                    <td>
                      {story.type === "media" && media?.url ? (
                        media.type === "video" ? (
                          <video src={media.url} className={styles.thumb} />
                        ) : (
                          <img
                            src={media.url}
                            className={styles.thumb}
                            alt={media.alt || story.title}
                          />
                        )
                      ) : (
                        <span className={styles.embedBadge}>Embed</span>
                      )}
                    </td>
                    <td>
                      <div className={styles.primaryCell}>
                        <strong>{story.title}</strong>
                        <span>{story.story_category_name || "No category"}</span>
                        <small>{story.slug}</small>
                      </div>
                    </td>
                    <td>
                      <span className={styles.typeBadge}>{story.type}</span>
                    </td>
                    <td className={styles.sourceCell}>
                      {story.type === "media" ? media?.url || "-" : story.embed_url || "-"}
                    </td>
                    <td>
                      <span className={`${styles.status} ${styles[status]}`}>
                        {status}
                      </span>
                    </td>
                    <td>{status === "scheduled" ? formatDate(story.publish_at) : "-"}</td>
                    <td>{formatDate(story.updated_at || story.created_at)}</td>
                    <td className={styles.actionCol}>
                      <Link
                        href={`/stories/${story.slug}`}
                        target="_blank"
                        className={styles.viewBtn}
                        aria-label={`View ${story.title}`}
                        title="View"
                      >
                        <FiEye />
                      </Link>
                      <Link
                        href={`/admin/stories/edit/${story.id}`}
                        className={styles.editBtn}
                        aria-label={`Edit ${story.title}`}
                        title="Edit"
                      >
                        <FiEdit2 />
                      </Link>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => setDeleteTarget(story)}
                        aria-label={`Delete ${story.title}`}
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className={styles.emptyState}>
                  Belum ada story yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <div className={styles.pagination}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Prev
          </Button>
          <span>
            Page {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>Delete Story</span>
                <h2>Hapus &quot;{deleteTarget.title}&quot;?</h2>
              </div>
            </div>
            <p className={styles.modalCopy}>
              Story akan dihapus permanen dari library stories dan tidak akan lagi
              muncul di halaman publik.
            </p>
            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleDelete(deleteTarget.id)}>
                Delete Story
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}
