"use client";

import { useEffect, useState } from "react";
import { FaThumbsUp } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import styles from "./LikeButton.module.scss";
import type { TotalResponse } from "@/src/types/api";

interface LikeButtonProps {
  postId: number | string;
  postTitle: string;
}

export default function LikeButton({ postId, postTitle }: LikeButtonProps) {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadLikes() {
      try {
        const res = await fetch(`/api/likes/${postId}`);
        const data = (await res.json()) as TotalResponse;
        if (mounted) {
          setLikes(data.total || 0);
        }
      } catch {
        toast.error("Gagal memuat like");
      }
    }

    void loadLikes();

    return () => {
      mounted = false;
    };
  }, [postId]);

  const handleLike = async () => {
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: postId, post_title: postTitle }),
      });

      if (res.ok) {
        setLiked(true);

        const summaryRes = await fetch(`/api/likes/${postId}`);
        const summary = (await summaryRes.json()) as TotalResponse;
        setLikes(summary.total || 0);

        toast.success("Terima kasih");
      } else {
        toast.error("Sudah pernah like");
      }
    } catch {
      toast.error("Gagal menambahkan like");
    }
  };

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
