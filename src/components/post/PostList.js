"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./PostList.module.scss";

export default function PostList({ posts = [], categories = [] }) {
  const [selectedCategory, setSelectedCategory] = useState(null);

  const filtered =
    selectedCategory === null
      ? posts
      : posts.filter((p) => p.category_id === selectedCategory);

  return (
    <section className={styles.postList}>
      <div className={styles.categoryButtons}>
        <button
          className={selectedCategory === null ? styles.active : ""}
          onClick={() => setSelectedCategory(null)}
        >
          All
        </button>

        <div className={styles.rightButtons}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={selectedCategory === cat.id ? styles.active : ""}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.cardsWrapper}>
        {filtered.map((post) => {
          const img = post.featured_image || "/placeholder.jpg";
          const isRemote = img.startsWith("http");

          return (
            <div key={post.id} className={styles.card}>
              <div className={styles.imageWrapper}>
                {isRemote ? (
                  // ⛔ JANGAN pakai next/image untuk remote
                  <img
                    src={img}
                    alt={post.title}
                    className={styles.image}
                    loading="lazy"
                  />
                ) : (
                  // ✅ Local image aman
                  <Image
                    src={img}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                )}
              </div>

              <div className={styles.content}>
                <h3>{post.title}</h3>
                <Link href={`/posts/${post.id}`} className={styles.button}>
                  Read More
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
