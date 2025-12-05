"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./PostList.module.scss"; // reuse style PostList

export default function PostByTag({ apiEndpoint = "/api" }) {
  const [tags, setTags] = useState([]);
  const [posts, setPosts] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [loading, setLoading] = useState(true);

  // ================= Load tags =================
  async function loadTags() {
    try {
      const endpoint = apiEndpoint?.trim() || "/api";
      const res = await fetch(`${endpoint}/tags`);
      const data = await res.json();
      const safeData = Array.isArray(data?.data) ? data.data : [];
      setTags(safeData);

      // Default All
      setSelectedTag(null);
    } catch (err) {
      console.error("Gagal load tags:", err);
      setTags([]);
    }
  }

  // ================= Load posts =================
  async function loadPosts(tagName) {
    try {
      setLoading(true);
      const endpoint = apiEndpoint?.trim() || "/api";
      const res = await fetch(`${endpoint}/posts`);
      const data = await res.json();
      const safeData = Array.isArray(data) ? data : [];

      const filteredPosts = tagName
        ? safeData.filter((post) => {
            const postTags = post?.tags || "";
            return postTags
              .split(",")
              .map((t) => t.trim())
              .includes(tagName);
          })
        : safeData; // null → tampil semua post

      setPosts(filteredPosts);
    } catch (err) {
      console.error("Gagal load posts:", err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTags();
  }, []);

  useEffect(() => {
    loadPosts(selectedTag);
  }, [selectedTag]);

  return (
    <section className={styles.postList}>
      {/* Tag Buttons */}
      <div className={styles.categoryButtons}>
        {/* BUTTON ALL di kiri */}
        <button
          className={selectedTag === null ? styles.active : ""}
          onClick={() => setSelectedTag(null)}
        >
          All
        </button>

        {/* BUTTON TAGS di kanan */}
        <div className={styles.rightButtons}>
          {tags.map((tag) => (
            <button
              key={tag.id || tag.slug || Math.random()}
              className={selectedTag === tag.name ? styles.active : ""}
              onClick={() => setSelectedTag(tag.name)}
            >
              {tag?.name || "Unnamed"}
            </button>
          ))}
        </div>
      </div>

      {/* Posts */}
      <div className={styles.cardsWrapper}>
        {loading ? (
          <p className={styles.loading}>Memuat post...</p>
        ) : posts.length === 0 ? (
          <p className={styles.empty}>Tidak ada post untuk tag ini.</p>
        ) : (
          posts.map((post) => {
            const imageSrc =
              post?.featured_image && post.featured_image.trim() !== ""
                ? post.featured_image
                : "/placeholder.jpg";

            return (
              <div key={post.id || Math.random()} className={styles.card}>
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

                  <div
                    className={styles.description}
                    dangerouslySetInnerHTML={{
                      __html: post?.content || "<p>Tidak ada deskripsi</p>",
                    }}
                  />

                  <p style={{ fontSize: "0.85rem", color: "#666", marginBottom: "10px" }}>
                    Tags: {post?.tags || "-"}
                  </p>

                  <a href={`/posts/${post?.id || "#"}`} className={styles.button}>
                    Read More
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
