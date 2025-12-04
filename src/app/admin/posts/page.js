'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './posts.module.scss';

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==============================
  // LOAD POSTS
  // ==============================
  useEffect(() => {
    async function loadPosts() {
      try {
        const res = await fetch('/api/posts');
        const data = await res.json();
        setPosts(data || []);
      } catch (error) {
        console.log("Error loading posts:", error);
      }
      setLoading(false);
    }
    loadPosts();
  }, []);

  // ==============================
  // DELETE POST
  // ==============================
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

      // Update state
      setPosts(prev => prev.filter(post => post.id !== id));

      alert("Post berhasil dihapus");
    } catch (error) {
      alert("Terjadi kesalahan koneksi");
    }
  }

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
              <th>Image</th>
              <th>Title</th>
              <th>Category</th>
              <th>Tags</th> 
              <th>Date</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {posts.length > 0 ? (
              posts.map(post => (
                <tr key={post.id}>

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

                  {/* DATE */}
                  <td>
                    {post.date
                      ? new Date(post.date).toLocaleDateString()
                      : "-"}
                  </td>

                  {/* ACTION BUTTONS */}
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
                <td colSpan={5} className={styles.emptyState}>
                  Tidak ada post.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
