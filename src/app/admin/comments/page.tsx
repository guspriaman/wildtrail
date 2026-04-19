"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./CommentsPage.module.scss";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import type { CommentRecord } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

type AdminComment = CommentRecord & {
  is_admin_read?: number;
};

type CommentFilter = "all" | "pending" | "approved" | "unread";

export default function AdminComments() {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminComment | null>(null);

  async function loadComments() {
    setLoading(true);
    try {
      const res = await fetch("/api/comments");
      const data: AdminComment[] = await res.json();
      setComments(Array.isArray(data) ? data : []);
      await fetch("/api/comments/mark-read", { method: "POST" });
    } finally {
      setLoading(false);
    }
  }

  async function approveComment(id: number) {
    try {
      const res = await fetch("/api/comments/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const result: ApiErrorResponse = await res.json();

      if (!res.ok) {
        setToast({ type: "error", message: `Gagal approve: ${result.error}` });
        return;
      }

      setComments((current) =>
        current.map((comment) =>
          comment.id === id ? { ...comment, status: "approved" } : comment
        )
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      setToast({ type: "error", message: `Terjadi kesalahan: ${message}` });
    }
  }

  async function deleteComment(id: number) {
    await fetch("/api/comments/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    setComments((current) => current.filter((comment) => comment.id !== id));
    setDeleteTarget(null);
    setToast({ type: "success", message: "Komentar berhasil dihapus." });
  }

  useEffect(() => {
    void loadComments();
  }, []);

  const filteredComments = useMemo(() => {
    return comments.filter((comment) => {
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "unread"
            ? comment.is_admin_read === 0
            : comment.status === filter;

      const haystack = `${comment.user_name} ${comment.user_email} ${comment.comment} ${comment.post_id}`.toLowerCase();
      const matchesQuery = haystack.includes(query.trim().toLowerCase());

      return matchesFilter && matchesQuery;
    });
  }, [comments, filter, query]);

  const stats = useMemo(
    () => [
      {
        label: "All Comments",
        value: comments.length,
      },
      {
        label: "Pending",
        value: comments.filter((comment) => comment.status === "pending").length,
      },
      {
        label: "Approved",
        value: comments.filter((comment) => comment.status === "approved").length,
      },
      {
        label: "Unread",
        value: comments.filter((comment) => comment.is_admin_read === 0).length,
      },
    ],
    [comments]
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Moderation</span>
          <h1>Comments Queue</h1>
          <p>Kelola komentar baru, approval, dan tindak lanjut editorial.</p>
        </div>

        <Button variant="secondary" onClick={() => void loadComments()}>
          Refresh
        </Button>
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
          placeholder="Cari nama, email, isi komentar, atau post ID"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <div className={styles.filterTabs}>
          {(["all", "pending", "approved", "unread"] as CommentFilter[]).map(
            (item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? styles.filterActive : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            )
          )}
        </div>
      </div>

      {loading ? (
        <div className={styles.emptyState}>Memuat komentar...</div>
      ) : filteredComments.length ? (
        <div className={styles.list}>
          {filteredComments.map((comment) => (
            <article key={comment.id} className={styles.commentCard}>
              <div className={styles.commentMain}>
                <div className={styles.commentHeader}>
                  <div>
                    <strong>{comment.user_name}</strong>
                    <span>{comment.user_email}</span>
                  </div>

                  <div className={styles.badges}>
                    <span
                      className={
                        comment.status === "pending"
                          ? styles.pending
                          : styles.approved
                      }
                    >
                      {comment.status}
                    </span>
                    {comment.is_admin_read === 0 ? (
                      <span className={styles.newComment}>new</span>
                    ) : null}
                  </div>
                </div>

                <p className={styles.commentBody}>{comment.comment}</p>

                <div className={styles.meta}>
                  <span>Post ID {comment.post_id}</span>
                  <span>
                    {comment.created_at
                      ? new Date(comment.created_at).toLocaleString()
                      : "-"}
                  </span>
                </div>
              </div>

              <div className={styles.actions}>
                {comment.status === "pending" ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void approveComment(comment.id)}
                  >
                    Approve
                  </Button>
                ) : null}

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteTarget(comment)}
                >
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          Tidak ada komentar yang cocok dengan filter ini.
        </div>
      )}

      {deleteTarget ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>Delete Comment</span>
                <h2>Hapus komentar dari {deleteTarget.user_name}?</h2>
              </div>
            </div>
            <p className={styles.modalCopy}>
              Komentar ini akan dihapus permanen dari antrian moderasi dan tidak dapat
              dipulihkan.
            </p>
            <div className={styles.actions}>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void deleteComment(deleteTarget.id)}>
                Delete Comment
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      ) : null}
    </div>
  );
}
