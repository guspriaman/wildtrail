"use client";

import { useEffect, useState } from "react";
import { FaThumbsUp } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import styles from "./LikeButton.module.scss";

export default function LikeButton({ postId, postTitle }) {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  const loadLikes = async () => {
    try {
      const res = await fetch(`/api/likes/${postId}`);
      const data = await res.json();
      setLikes(data.total || 0);
    } catch (err) {
      toast.error("Gagal memuat like");
    }
  };

  const handleLike = async () => {
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: postId, post_title: postTitle }),
      });

      if (res.ok) {
        setLiked(true);
        loadLikes();
        toast.success("Terima kasih ❤️");
      } else {
        toast.error("Sudah pernah like");
      }
    } catch {
      toast.error("Gagal menambahkan like");
    }
  };

  useEffect(() => {
    loadLikes();
  }, [postId]);

  return (
    <div className={styles.likeWrapper}>
      <Toaster position="top-right" />

      <button
        onClick={handleLike}
        disabled={liked}
        className={`${styles.likeButton} ${liked ? styles.liked : ""}`}
      >
        <FaThumbsUp />
        <span>{liked ? "Liked" : "Like"}</span>
      </button>

      <span className={styles.likeCount}>{likes}</span>
    </div>
  );
}
