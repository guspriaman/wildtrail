"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./posts.module.scss";

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [likesMap, setLikesMap] = useState({});
  const [comments, setComments] = useState([]);
  const [activePost, setActivePost] = useState(null);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10;

  function normalizeStatus(post) {
    if (!post?.status) return "draft";
    return post.status.toLowerCase();
  }

  function formatDate(date) {
    if (!date) return "-";

    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  useEffect(() => {
    async function loadData() {
      try {
        const [postRes, commentRes, likesRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/comments"),
          fetch("/api/likes/summary"),
        ]);

        const postsData = await postRes.json();
        const commentsData = await commentRes.json();
        const likesData = await likesRes.json();

        const likeMap = likesData.reduce((acc, item) => {
          acc[item.id] = item.total_likes;
          return acc;
        }, {});

        setPosts(postsData || []);
        setComments(commentsData || []);
        setLikesMap(likeMap);
      } catch (error) {
        console.log("Error loading data:", error);
      }
      setLoading(false);
    }

    loadData();
  }, []);

  function getCommentStats(postId) {
    const postComments = comments.filter((c) => c.post_id === postId);

    return {
      total: postComments.length,
      pending: postComments.filter((c) => c.status === "pending").length,
      data: postComments,
    };
  }

  // DELETE POST
  async function handleDelete(id) {
    const yes = confirm("Yakin ingin menghapus post ini?");
    if (!yes) return;

    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        alert("Gagal menghapus: " + err.error);
        return;
      }

      setPosts((prev) => prev.filter((post) => post.id !== id));
      alert("Post berhasil dihapus");
    } catch (error) {
      alert("Terjadi kesalahan koneksi");
    }
  }

  // ===================== Pagination Logic =====================
  const totalPages = Math.ceil(posts.length / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const currentPosts = posts.slice(startIndex, startIndex + postsPerPage);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  if (loading) return <p className={styles.loading}>Loading...</p>;

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <div className={styles.headerRow}>
        <h1>Posts</h1>
        <Link href="/admin/posts/create">
          <button className={styles.createBtn}>+ Create New Post</button>
        </Link>
      </div>

      {/* TABLE */}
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
              currentPosts.map((post, index) => (
                <tr key={post.id}>
                  {/* NO */}
                  <td>{startIndex + index + 1}</td>

                  {/* IMAGE */}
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

                  {/* TITLE */}
                  <td>{post.title}</td>

                  {/* CATEGORY */}
                  <td>{post.category_name || "-"}</td>
                  <td>{post.tags || "-"}</td>
                  <td>
                    {(() => {
                      const status = normalizeStatus(post);

                      return (
                        <span className={`${styles.status} ${styles[status]}`}>
                          {status}
                        </span>
                      );
                    })()}
                  </td>

                  {/* PUBLISH AT */}
                  <td>
                    {normalizeStatus(post) === "scheduled"
                      ? formatDate(post.publish_at)
                      : "-"}
                  </td>

                  <td>
                    {post.updated_at && post.updated_at !== post.created_at
                      ? formatDate(post.updated_at)
                      : formatDate(post.created_at)}
                  </td>

                  {/* COMMENTS */}
                  <td>
                    {(() => {
                      const stats = getCommentStats(post.id);

                      return (
                        <button
                          className={styles.commentBtn}
                          onClick={() => setActivePost(post)}
                        >
                          {stats.total} Comments
                          {stats.pending > 0 && (
                            <span className={styles.pendingBadge}>
                              {stats.pending}
                            </span>
                          )}
                        </button>
                      );
                    })()}
                  </td>

                  {/* LIKES */}
                  <td className={styles.center}>{likesMap[post.id] || 0}</td>

                  {/* ACTION */}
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
              ))
            ) : (
              <tr>
                <td colSpan={9} className={styles.emptyState}>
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
              <button onClick={() => setActivePost(null)}>✕</button>
            </div>

            <div className={styles.modalBody}>
              {getCommentStats(activePost.id).data.length > 0 ? (
                getCommentStats(activePost.id).data.map((c) => (
                  <div key={c.id} className={styles.commentItem}>
                    <div>
                      <strong>{c.user_name}</strong>
                      <p>{c.comment}</p>
                      <small>{new Date(c.created_at).toLocaleString()}</small>
                    </div>

                    <div className={styles.commentActions}>
                      {c.status === "pending" && (
                        <button
                          className={styles.approveBtn}
                          onClick={async () => {
                            await fetch("/api/comments/approve", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: c.id }),
                            });
                            setActivePost(null);
                            location.reload();
                          }}
                        >
                          Approve
                        </button>
                      )}

                      <button
                        className={styles.deleteBtn}
                        onClick={async () => {
                          await fetch("/api/comments/delete", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: c.id }),
                          });
                          setActivePost(null);
                          location.reload();
                        }}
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

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => goToPage(i + 1)}
              className={currentPage === i + 1 ? styles.activePage : ""}
            >
              {i + 1}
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
