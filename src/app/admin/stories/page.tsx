/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Toast from "@/src/components/Toast/Toast";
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
    const yes = confirm("Yakin ingin menghapus story ini?");
    if (!yes) return;

    try {
      const res = await fetch(`/api/stories/${id}`, {
        method: "DELETE",
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Gagal menghapus story",
        });
        return;
      }

      setStories((prev) => prev.filter((story) => story.id !== id));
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

  const totalPages = Math.ceil(stories.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const currentStories = stories.slice(startIndex, startIndex + perPage);

  if (loading) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <h1>Stories</h1>

        <Link href="/admin/stories/create">
          <button className={styles.createBtn}>+ Create New Story</button>
        </Link>
      </div>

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

                    <td>{story.title}</td>

                    <td>
                      <span className={styles.typeBadge}>{story.type}</span>
                    </td>

                    <td>{story.type === "media" ? media?.url || "-" : story.embed_url}</td>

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
                        onClick={() => void handleDelete(story.id)}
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

      {totalPages > 1 && (
        <div className={styles.pagination}>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              onClick={() => setCurrentPage(index + 1)}
              className={currentPage === index + 1 ? styles.activePage : ""}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}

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
