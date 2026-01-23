"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./posts.module.scss";

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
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
    async function loadPosts() {
      try {
        const res = await fetch("/api/posts");
        const data = await res.json();
        setPosts(data || []);
      } catch (error) {
        console.log("Error loading posts:", error);
      }
      setLoading(false);
    }
    loadPosts();
  }, []);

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

                  {/* ACTION */}
                  <td className={styles.actionCol}>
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