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
        toast.error(
          `Your note could not be delivered yet. ${result.error || "Please try again."}`
        );
        return;
      }

      setName("");
      setEmail("");
      setComment("");

      toast.success(
        "Your note has been sent and will appear after editorial review."
      );

      if (typeof onSuccess === "function") onSuccess();
    } catch {
      setLoading(false);
      toast.error("A quiet glitch interrupted the note. Please try again.");
    }
  }

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <form onSubmit={submitComment} className={styles.commentForm}>
        <div className={styles.formIntro}>
          <p className={styles.kicker}>Leave a field note</p>
          <h3>Share what this trail stirred in you</h3>
          <p className={styles.guidance}>
            Gentle reflections, useful tips, and kind observations help every
            reader travel a little farther.
          </p>
        </div>

        <input
          type="text"
          placeholder="Your name"
          value={userName}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email address"
          value={userEmail}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <textarea
          placeholder="Write a thoughtful note for fellow wanderers..."
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          required
        />

        <button disabled={loading}>
          {loading ? "Sending your note..." : "Leave a note"}
        </button>
      </form>
    </>
  );
}
