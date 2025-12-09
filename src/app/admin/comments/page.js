"use client";

import { useEffect, useState } from "react";
import styles from "./AdminComments.module.scss";
import Button from "@/src/components/ui/Button";

export default function AdminComments() {
  const [comments, setComments] = useState([]);

  const loadComments = async () => {
    const res = await fetch("/api/comments");
    const data = await res.json();
    setComments(data);

    // tandai komentar sudah dibaca admin
    await fetch("/api/comments/mark-read", { method: "POST" });
  };

  const approveComment = async (id) => {
    try {
      const res = await fetch("/api/comments/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const result = await res.json();

      if (!res.ok) {
        alert("Gagal approve: " + result.error);
        return;
      }

      loadComments();
    } catch (err) {
      alert("Terjadi kesalahan: " + err.message);
    }
  };

  const deleteComment = async (id) => {
    if (!confirm("Hapus komentar ini?")) return;

    await fetch("/api/comments/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    loadComments();
  };

  useEffect(() => {
    loadComments();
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
          {comments.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.post_id}</td>
              <td>{c.user_name}</td>

              <td className={styles.comment}>{c.comment}</td>

              <td>
                {c.status === "pending" ? (
                  <span className={styles.pending}>Pending</span>
                ) : (
                  <span className={styles.approved}>Approved</span>
                )}
              </td>

              <td>
                {c.is_admin_read === 0 && (
                  <span className={styles.newComment}>NEW</span>
                )}
              </td>

              <td>{new Date(c.created_at).toLocaleString()}</td>

              <td className={styles.actions}>
                {c.status === "pending" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => approveComment(c.id)}
                  >
                    Approve
                  </Button>
                )}

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => deleteComment(c.id)}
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
