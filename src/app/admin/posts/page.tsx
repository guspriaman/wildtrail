/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./PostsPage.module.scss";
import type {
  CommentRecord,
  LikeSummaryRow,
  PostWithTagSummary,
} from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

type PostStatusBadge = "draft" | "published" | "scheduled";
type LikesMap = Record<number, number>;
type CommentStats = {
  total: number;
  pending: number;
  data: CommentRecord[];
};

function normalizeStatus(post: PostWithTagSummary): PostStatusBadge {
  if (!post.status) return "draft";
  const status = post.status.toLowerCase();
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

export default function PostsPage() {
  const [posts, setPosts] = useState<PostWithTagSummary[]>([]);
  const [likesMap, setLikesMap] = useState<LikesMap>({});
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [activePost, setActivePost] = useState<PostWithTagSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const postsPerPage = 10;

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [postRes, commentRes, likesRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/comments"),
          fetch("/api/likes/summary"),
        ]);

        const [postsData, commentsData, likesData]: [
          PostWithTagSummary[],
          CommentRecord[],
          LikeSummaryRow[]
        ] = await Promise.all([
          postRes.json(),
          commentRes.json(),
          likesRes.json(),
        ]);

        if (!active) return;

        const likeMap = likesData.reduce<LikesMap>((acc, item) => {
          acc[item.id] = item.total_likes;
          return acc;
        }, {});

        setPosts(Array.isArray(postsData) ? postsData : []);
        setComments(Array.isArray(commentsData) ? commentsData : []);
        setLikesMap(likeMap);
      } catch (error) {
        console.log("Error loading data:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };
  }, []);

  function getCommentStats(postId: number): CommentStats {
    const postComments = comments.filter((comment) => comment.post_id === postId);

    return {
      total: postComments.length,
      pending: postComments.filter((comment) => comment.status === "pending")
        .length,
      data: postComments,
    };
  }

  async function handleDelete(id: number) {
    const yes = confirm("Yakin ingin menghapus post ini?");
    if (!yes) return;

    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        alert("Gagal menghapus: " + err.error);
        return;
      }

      setPosts((prev) => prev.filter((post) => post.id !== id));
      setComments((prev) => prev.filter((comment) => comment.post_id !== id));
      setLikesMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setActivePost((prev) => (prev?.id === id ? null : prev));
      alert("Post berhasil dihapus");
    } catch {
      alert("Terjadi kesalahan koneksi");
    }
  }

  async function moderateComment(id: number, action: "approve" | "delete") {
    const endpoint =
      action === "approve" ? "/api/comments/approve" : "/api/comments/delete";

    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    if (action === "approve") {
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === id ? { ...comment, status: "approved" } : comment
        )
      );
      return;
    }

    setComments((prev) => prev.filter((comment) => comment.id !== id));
  }

  const totalPages = Math.ceil(posts.length / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const currentPosts = posts.slice(startIndex, startIndex + postsPerPage);

  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  if (loading) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <h1>Posts</h1>
        <Link href="/admin/posts/create">
          <button className={styles.createBtn}>+ Create New Post</button>
        </Link>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>Image</th>
              <th>Title</th>
              <th>Category</th>
              <th>Tags</th>
              <th>Status</th>
              <th>Publish At</th>
              <th>Date</th>
              <th>Comments</th>
              <th className={styles.center}>Likes</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentPosts.length > 0 ? (
              currentPosts.map((post, index) => {
                const status = normalizeStatus(post);
                const commentStats = getCommentStats(post.id);

                return (
                  <tr key={post.id}>
                    <td>{startIndex + index + 1}</td>

                    <td>
                      {post.featured_image ? (
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className={styles.thumb}
                        />
                      ) : (
                        <span className={styles.noImage}>No Image</span>
                      )}
                    </td>

                    <td>{post.title}</td>
                    <td>{post.category_name || "-"}</td>
                    <td>{post.tags || "-"}</td>
                    <td>
                      <span className={`${styles.status} ${styles[status]}`}>
                        {status}
                      </span>
                    </td>

                    <td>
                      {status === "scheduled" ? formatDate(post.publish_at) : "-"}
                    </td>

                    <td>
                      {post.updated_at && post.updated_at !== post.created_at
                        ? formatDate(post.updated_at)
                        : formatDate(post.created_at)}
                    </td>

                    <td>
                      <button
                        className={styles.commentBtn}
                        onClick={() => setActivePost(post)}
                      >
                        {commentStats.total} Comments
                        {commentStats.pending > 0 && (
                          <span className={styles.pendingBadge}>
                            {commentStats.pending}
                          </span>
                        )}
                      </button>
                    </td>

                    <td className={styles.center}>{likesMap[post.id] || 0}</td>

                    <td className={styles.actionCol}>
                      <Link href={`/posts/${post.id}`} target="_blank">
                        <button className={styles.viewBtn}>View</button>
                      </Link>

                      <Link href={`/admin/posts/edit/${post.id}`}>
                        <button className={styles.editBtn}>Edit</button>
                      </Link>

                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(post.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={11} className={styles.emptyState}>
                  Tidak ada post.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {activePost && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Comments: {activePost.title}</h3>
              <button type="button" onClick={() => setActivePost(null)}>
                x
              </button>
            </div>

            <div className={styles.modalBody}>
              {getCommentStats(activePost.id).data.length > 0 ? (
                getCommentStats(activePost.id).data.map((comment) => (
                  <div key={comment.id} className={styles.commentItem}>
                    <div>
                      <strong>{comment.user_name}</strong>
                      <p>{comment.comment}</p>
                      <small>{formatDate(comment.created_at)}</small>
                    </div>

                    <div className={styles.commentActions}>
                      {comment.status === "pending" && (
                        <button
                          className={styles.approveBtn}
                          onClick={() => void moderateComment(comment.id, "approve")}
                        >
                          Approve
                        </button>
                      )}

                      <button
                        className={styles.deleteBtn}
                        onClick={() => void moderateComment(comment.id, "delete")}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p>Tidak ada komentar.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index + 1}
              onClick={() => goToPage(index + 1)}
              className={currentPage === index + 1 ? styles.activePage : ""}
            >
              {index + 1}
            </button>
          ))}

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
