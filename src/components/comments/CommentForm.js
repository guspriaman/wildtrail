"use client";

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import styles from "./Comments.module.scss";

export default function CommentForm({ postId, onSuccess }) {
  const [user_name, setName] = useState("");
  const [user_email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submitComment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: postId,
          user_name,
          user_email,
          comment,
        }),
      });

      const result = await res.json();
      setLoading(false);

      if (!res.ok) {
        toast.error(`Gagal mengirim komentar! (${result.error || "Error"})`);
        return;
      }

      // Reset form
      setName("");
      setEmail("");
      setComment("");

      toast.success("Komentar berhasil dikirim! Akan tampil setelah disetujui admin.");

      if (typeof onSuccess === "function") onSuccess();
    } catch (err) {
      setLoading(false);
      toast.error("Terjadi kesalahan. Coba lagi.");
    }
  };

  return (
    <>
      {/* Hot toast container */}
      <Toaster position="top-right" reverseOrder={false} />

      <form onSubmit={submitComment} className={styles.commentForm}>
        <input
          type="text"
          placeholder="Nama"
          value={user_name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={user_email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <textarea
          placeholder="Komentar kamu..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />

        <button disabled={loading}>
          {loading ? "Mengirim..." : "Kirim Komentar"}
        </button>
      </form>
    </>
  );
}
