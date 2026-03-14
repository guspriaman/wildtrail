"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./PostCardListV2.module.scss";
import type { PostWithTagSummary, Tag } from "@/src/types/content";

interface PostByTagProps {
  posts?: PostWithTagSummary[];
  tags?: Tag[];
}

export default function PostByTag({
  posts = [],
  tags = [],
}: PostByTagProps) {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filtered =
    selectedTag === null
      ? posts
      : posts.filter((post) =>
          (post.tags || "")
            .split(",")
            .map((tag) => tag.trim())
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
          const img =
            typeof post.featured_image === "string" &&
            post.featured_image.startsWith("http")
              ? post.featured_image
              : "/placeholder.jpg";

          return (
            <div key={post.id} className={styles.card}>
              <div className={styles.imageWrapper}>
                <Image
                  src={img}
                  alt={post.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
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
