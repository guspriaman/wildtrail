"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./PostListByCategory.module.scss";

export default function PostListByCategory({ slug, apiEndpoint = "/api" }) {
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load category info berdasarkan slug
  async function loadCategory() {
    try {
      const res = await fetch(`${apiEndpoint}/categories`);
      const data = await res.json();
      const categories = Array.isArray(data) ? data : [];

      // Temukan category sesuai slug
      const matchedCategory = categories.find((cat) => {
        const catSlug =
          cat.slug ||
          (cat.name ? cat.name.toLowerCase().replace(/\s+/g, "-") : "");
        return catSlug === slug;
      });

      setCategory(matchedCategory || null);
      return matchedCategory || null;
    } catch (err) {
      console.error("Gagal load category:", err);
      setCategory(null);
      return null;
    }
  }

  // Load post berdasarkan categoryId
  async function loadPosts(categoryId) {
    try {
      setLoading(true);
      const res = await fetch(`${apiEndpoint}/posts`);
      const data = await res.json();
      const postsData = Array.isArray(data) ? data : [];

      const filteredPosts = categoryId
        ? postsData.filter((post) => post.category_id === categoryId)
        : [];

      setPosts(filteredPosts);
    } catch (err) {
      console.error("Gagal load posts:", err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!slug) return;

    // Load category dan post bersamaan
    async function fetchData() {
      const cat = await loadCategory();
      if (cat?.id) {
        await loadPosts(cat.id);
      } else {
        setPosts([]);
        setLoading(false);
      }
    }

    fetchData();
  }, [slug]);

  if (loading) return <p className={styles.loading}>Memuat post...</p>;
  if (!category) return <p className={styles.empty}>Kategori tidak ditemukan.</p>;

  return (
    <section className={styles.postList}>
      <h2 className={styles.heading}>Posts di kategori: {category.name}</h2>

      <div className={styles.cardsWrapper}>
        {posts.length === 0 ? (
          <p className={styles.empty}>Tidak ada post di kategori ini.</p>
        ) : (
          posts.map((post) => {
            const imageSrc =
              post?.featured_image && post.featured_image.trim() !== ""
                ? post.featured_image
                : "/placeholder.jpg";

            return (
              <div key={post.id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <Image
                    src={imageSrc}
                    alt={post?.title || "No title"}
                    fill
                    style={{ objectFit: "cover" }}
                    priority
                  />
                </div>

                <div className={styles.content}>
                  <h3>{post?.title || "Untitled Post"}</h3>

                  <p className={styles.description}>
                    {post?.content
                      ? post.content.length > 150
                        ? post.content.substring(0, 150) + "..."
                        : post.content
                      : "Tidak ada deskripsi"}
                  </p>

                  <Link href={`/posts/${post?.id}`} className={styles.button}>
                    Read More
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
