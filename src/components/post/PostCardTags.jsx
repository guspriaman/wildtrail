"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./PostCardTags.module.scss";

/* ================= HELPERS ================= */
function resolveImage(src) {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http") || src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = "") {
  return html.replace(/<[^>]*>/g, "");
}

function excerpt(html = "", limit = 150) {
  const text = stripHtml(html);
  return text.length > limit ? text.slice(0, limit) + "..." : text;
}

function slugify(text = "") {
  return text.toLowerCase().trim().replace(/\s+/g, "-");
}

/* ================= COMPONENT ================= */
export default function PostCardTags({ posts = [], tags = [] }) {
  const [selectedTag, setSelectedTag] = useState(null);
  const router = useRouter();

  const filtered =
    selectedTag === null
      ? posts
      : posts.filter((p) =>
          (p.tags || "")
            .toLowerCase()
            .split(",")
            .map((t) => t.trim())
            .includes(selectedTag.toLowerCase())
        );

  if (!posts.length) {
    return <p className={styles.empty}>Tidak ada post.</p>;
  }

  return (
    <section className={styles.postList}>
      {/* TAG FILTER */}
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

      {/* CARDS */}
      <div className={styles.cardsWrapper}>
        {filtered.map((post, index) => {
          const imageSrc = resolveImage(post.featured_image);

          return (
            <article
              key={post.id}
              className={styles.card}
              role="link"
              tabIndex={0}
              onClick={() => router.push(`/posts/${post.id}`)}
              onKeyDown={(e) =>
                e.key === "Enter" && router.push(`/posts/${post.id}`)
              }
            >
              {/* IMAGE */}
              <div className={styles.imageWrapper}>
                {imageSrc.startsWith("http") ? (
                  <img src={imageSrc} alt={post.title} className={styles.image} />
                ) : (
                  <Image
                    src={imageSrc}
                    alt={post.title}
                    fill
                    style={{ objectFit: "cover" }}
                    priority={index < 3}
                  />
                )}
              </div>

              {/* CONTENT */}
              <div className={styles.content}>
                {post.tags && (
                  <div className={styles.category}>
                    {post.tags.split(",").map((t, i) => (
                      <Link
                        key={i}
                        href={`/tags/${slugify(t)}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {t.trim()}
                      </Link>
                    ))}
                  </div>
                )}

                <h3 className={styles.title}>{post.title}</h3>

                <div className={styles.meta}>
                  <span>👍 {post.likes || 0}</span>
                  <span>💬 {post.comment_count || 0}</span>
                </div>

                <p className={styles.description}>{excerpt(post.content)}</p>

                <span className={styles.button}>Read More →</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
