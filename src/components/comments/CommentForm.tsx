"use client";

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import styles from "./Comments.module.scss";

interface CommentFormProps {
  postId: number | string;
  onSuccess?: () => void;
}

type CommentResponse = {
  error?: string;
};

export default function CommentForm({
  postId,
  onSuccess,
}: CommentFormProps) {
  const [userName, setName] = useState("");
  const [userEmail, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitComment(event: { preventDefault(): void }) {
    event.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: postId,
          user_name: userName,
          user_email: userEmail,
          comment,
        }),
      });

      const result: CommentResponse = await res.json();
      setLoading(false);

      if (!res.ok) {
        toast.error(`Gagal mengirim komentar! (${result.error || "Error"})`);
        return;
      }

      setName("");
      setEmail("");
      setComment("");

      toast.success("Komentar berhasil dikirim! Akan tampil setelah disetujui admin.");

      if (typeof onSuccess === "function") onSuccess();
    } catch {
      setLoading(false);
      toast.error("Terjadi kesalahan. Coba lagi.");
    }
  }

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <form onSubmit={submitComment} className={styles.commentForm}>
        <input
          type="text"
          placeholder="Nama"
          value={userName}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={userEmail}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <textarea
          placeholder="Komentar kamu..."
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          required
        />

        <button disabled={loading}>
          {loading ? "Mengirim..." : "Kirim Komentar"}
        </button>
      </form>
    </>
  );
}
