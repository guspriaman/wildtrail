"use client";

import { useEffect, useState } from "react";
import styles from "./AdminComments.module.scss";
import Button from "@/src/components/ui/Button";
import type { CommentRecord } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

type AdminComment = CommentRecord & {
  is_admin_read?: number;
};

export default function AdminComments() {
  const [comments, setComments] = useState<AdminComment[]>([]);

  async function loadComments() {
    const res = await fetch("/api/comments");
    const data: AdminComment[] = await res.json();
    setComments(Array.isArray(data) ? data : []);

    await fetch("/api/comments/mark-read", { method: "POST" });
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
        alert("Gagal approve: " + result.error);
        return;
      }

      await loadComments();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      alert("Terjadi kesalahan: " + message);
    }
  }

  async function deleteComment(id: number) {
    if (!confirm("Hapus komentar ini?")) return;

    await fetch("/api/comments/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    await loadComments();
  }

  useEffect(() => {
    let active = true;

    async function initialLoadComments() {
      const res = await fetch("/api/comments");
      const data: AdminComment[] = await res.json();
      if (!active) return;
      setComments(Array.isArray(data) ? data : []);
      await fetch("/api/comments/mark-read", { method: "POST" });
    }

    void initialLoadComments();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.wrapper}>
      <h1>Admin: Semua Komentar</h1>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Post</th>
            <th>Nama</th>
            <th>Komentar</th>
            <th>Status</th>
            <th>Baru?</th>
            <th>Tanggal</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {comments.map((comment) => (
            <tr key={comment.id}>
              <td>{comment.id}</td>
              <td>{comment.post_id}</td>
              <td>{comment.user_name}</td>

              <td className={styles.comment}>{comment.comment}</td>

              <td>
                {comment.status === "pending" ? (
                  <span className={styles.pending}>Pending</span>
                ) : (
                  <span className={styles.approved}>Approved</span>
                )}
              </td>

              <td>
                {comment.is_admin_read === 0 && (
                  <span className={styles.newComment}>NEW</span>
                )}
              </td>

              <td>
                {comment.created_at
                  ? new Date(comment.created_at).toLocaleString()
                  : "-"}
              </td>

              <td className={styles.actions}>
                {comment.status === "pending" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void approveComment(comment.id)}
                  >
                    Approve
                  </Button>
                )}

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => void deleteComment(comment.id)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
