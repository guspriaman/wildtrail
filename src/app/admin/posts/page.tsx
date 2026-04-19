/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import { FiEdit2, FiEye, FiHeart, FiMessageSquare, FiTrash2 } from "react-icons/fi";
import styles from "./PostsPage.module.scss";
import type {
  CommentRecord,
  LikeSummaryRow,
  PostWithTagSummary,
} from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

type PostStatusBadge = "draft" | "published" | "scheduled";
type LikesMap = Record<number, number>;
type PostFilter = "all" | PostStatusBadge;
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
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PostFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<PostWithTagSummary | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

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
        console.error("Error loading data:", error);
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
      pending: postComments.filter((comment) => comment.status === "pending").length,
      data: postComments,
    };
  }

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        setToast({ type: "error", message: `Gagal menghapus: ${err.error}` });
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
      setDeleteTarget(null);
      setToast({ type: "success", message: "Post berhasil dihapus." });
    } catch {
      setToast({ type: "error", message: "Terjadi kesalahan koneksi" });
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

  const filteredPosts = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    return posts.filter((post) => {
      const status = normalizeStatus(post);
      const matchesFilter = filter === "all" ? true : status === filter;
      const haystack =
        `${post.title} ${post.slug || ""} ${post.category_name || ""} ${post.tags || ""}`.toLowerCase();
      const matchesQuery = haystack.includes(trimmed);

      return matchesFilter && matchesQuery;
    });
  }, [filter, posts, query]);

  const stats = useMemo(
    () => [
      { label: "Total Posts", value: posts.length },
      {
        label: "Published",
        value: posts.filter((post) => normalizeStatus(post) === "published").length,
      },
      {
        label: "Drafts",
        value: posts.filter((post) => normalizeStatus(post) === "draft").length,
      },
      {
        label: "Pending Comments",
        value: comments.filter((comment) => comment.status === "pending").length,
      },
    ],
    [comments, posts]
  );

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / postsPerPage));
  const startIndex = (currentPage - 1) * postsPerPage;
  const currentPosts = filteredPosts.slice(startIndex, startIndex + postsPerPage);

  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  if (loading) {
    return <div className={styles.emptyState}>Loading posts...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Publishing</span>
          <h1>Posts</h1>
          <p>Kelola artikel, status publish, engagement, dan moderasi komentar.</p>
        </div>

        <Link href="/admin/posts/create" className={styles.createBtn}>
          Create New Post
        </Link>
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
          type="text"
          placeholder="Cari title, slug, kategori, atau tags"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCurrentPage(1);
          }}
        />

        <div className={styles.filterTabs}>
          {(["all", "published", "draft", "scheduled"] as PostFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? styles.filterActive : ""}
              onClick={() => {
                setFilter(item);
                setCurrentPage(1);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>Preview</th>
              <th>Post</th>
              <th>Status</th>
              <th>Schedule</th>
              <th>Updated</th>
              <th>Comments</th>
              <th>Likes</th>
              <th>Actions</th>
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
                        <span className={styles.noImage}>No image</span>
                      )}
                    </td>
                    <td>
                      <div className={styles.primaryCell}>
                        <strong>{post.title}</strong>
                        <span>{post.category_name || "Uncategorized"}</span>
                        <small>{post.tags || "No tags assigned"}</small>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.status} ${styles[status]}`}>
                        {status}
                      </span>
                    </td>
                    <td>{status === "scheduled" ? formatDate(post.publish_at) : "-"}</td>
                    <td>
                      {post.updated_at && post.updated_at !== post.created_at
                        ? formatDate(post.updated_at)
                        : formatDate(post.created_at)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.commentBtn}
                        onClick={() => setActivePost(post)}
                        aria-label={`Open comments for ${post.title}`}
                        title="Comments"
                      >
                        <span className={styles.commentIconRow}>
                          <FiMessageSquare />
                          <strong>{commentStats.total}</strong>
                        </span>
                        {commentStats.pending > 0 ? (
                          <span className={styles.pendingBadge}>
                            {commentStats.pending} pending
                          </span>
                        ) : null}
                      </button>
                    </td>
                    <td>
                      <span className={styles.metricBadge} title="Likes">
                        <FiHeart />
                        <strong>{likesMap[post.id] || 0}</strong>
                      </span>
                    </td>
                    <td className={styles.actionCol}>
                      <Link
                        href={`/posts/${post.id}`}
                        target="_blank"
                        className={styles.viewBtn}
                        aria-label={`View ${post.title}`}
                        title="View"
                      >
                        <FiEye />
                      </Link>
                      <Link
                        href={`/admin/posts/edit/${post.id}`}
                        className={styles.editBtn}
                        aria-label={`Edit ${post.title}`}
                        title="Edit"
                      >
                        <FiEdit2 />
                      </Link>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => setDeleteTarget(post)}
                        aria-label={`Delete ${post.title}`}
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className={styles.emptyState}>
                  Tidak ada post yang cocok dengan filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {activePost ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Moderation Queue</span>
                <h3>Comments for {activePost.title}</h3>
              </div>

              <Button variant="secondary" size="sm" onClick={() => setActivePost(null)}>
                Close
              </Button>
            </div>

            <div className={styles.modalBody}>
              {getCommentStats(activePost.id).data.length > 0 ? (
                getCommentStats(activePost.id).data.map((comment) => (
                  <div key={comment.id} className={styles.commentItem}>
                    <div className={styles.commentMain}>
                      <strong>{comment.user_name}</strong>
                      <span>{comment.user_email}</span>
                      <p>{comment.comment}</p>
                      <small>{formatDate(comment.created_at)}</small>
                    </div>

                    <div className={styles.commentActions}>
                      {comment.status === "pending" ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => void moderateComment(comment.id, "approve")}
                        >
                          Approve
                        </Button>
                      ) : null}

                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => void moderateComment(comment.id, "delete")}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.emptyPanel}>Tidak ada komentar untuk post ini.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Delete Post</span>
                <h3>Hapus &quot;{deleteTarget.title}&quot;?</h3>
              </div>
            </div>
            <p className={styles.modalCopy}>
              Post akan dihapus permanen bersama relasi komentar dan data engagement
              yang terkait di dashboard admin.
            </p>
            <div className={styles.commentActions}>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => void handleDelete(deleteTarget.id)}
              >
                Delete Post
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {totalPages > 1 ? (
        <div className={styles.pagination}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </Button>
          <span>
            Page {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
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
