"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./PostList.module.scss";

export default function PostByTag({ posts = [], tags = [] }) {
  const [selectedTag, setSelectedTag] = useState(null);

  const filtered =
    selectedTag === null
      ? posts
      : posts.filter((post) =>
          (post.tags || "")
            .split(",")
            .map((t) => t.trim())
            .includes(selectedTag)
        );

  return (
    <section className={styles.postList}>
      <div className={styles.categoryButtons}>
        <button
          className={selectedTag === null ? styles.active : ""}
          onClick={() => setSelectedTag(null)}
        >
          All
        </button>

        <div className={styles.rightButtons}>
          {tags.map((tag) => (
            <button
              key={tag.id}
              className={selectedTag === tag.name ? styles.active : ""}
              onClick={() => setSelectedTag(tag.name)}
            >
              {tag.name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.cardsWrapper}>
        {filtered.map((post) => {
          const img = post.featured_image || "/placeholder.jpg";
          return (
            <div key={post.id} className={styles.card}>
              <div className={styles.imageWrapper}>
                <Image src={img} alt={post.title} fill />
              </div>
              <div className={styles.content}>
                <h3>{post.title}</h3>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
