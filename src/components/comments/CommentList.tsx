"use client";

import { useEffect, useState } from "react";
import styles from "./Comments.module.scss";
import type { CommentRecord } from "@/src/types/content";

function getColorFromString(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = value.charCodeAt(index) + ((hash << 5) - hash);
  }

  return `hsl(${hash % 360}, 70%, 60%)`;
}

interface CommentListProps {
  postId: number | string;
}

export default function CommentList({ postId }: CommentListProps) {
  const [comments, setComments] = useState<CommentRecord[]>([]);

  useEffect(() => {
    let mounted = true;

    async function loadComments() {
      const res = await fetch(`/api/comments/${postId}`);
      const data = (await res.json()) as CommentRecord[];

      if (mounted) {
        setComments(Array.isArray(data) ? data : []);
      }
    }

    void loadComments();

    return () => {
      mounted = false;
    };
  }, [postId]);

  return (
    <div className={styles.commentList}>
      <h3>{comments.length} Komentar</h3>

      {comments.length === 0 && (
        <p className={styles.noComment}>Belum ada komentar.</p>
      )}

      {comments.map((comment) => {
        const avatarLetter = comment.user_name.charAt(0).toUpperCase();
        const avatarColor = getColorFromString(comment.user_name);

        return (
          <div key={comment.id} className={styles.commentItem}>
            <div
              className={styles.avatar}
              style={{ backgroundColor: avatarColor }}
            >
              {avatarLetter}
            </div>

            <div className={styles.commentContent}>
              <p className={styles.commentName}>
                <strong>{comment.user_name}</strong>
              </p>

              <p className={styles.commentText}>{comment.comment}</p>

              <span className={styles.commentDate}>
                {comment.created_at
                  ? new Date(comment.created_at).toLocaleString()
                  : "-"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
