"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./PostCardTags.module.scss";
import type { PostWithTagSummary, Tag } from "@/src/types/content";

function resolveImage(src?: string | null): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http") || src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function excerpt(html = "", limit = 150): string {
  const text = stripHtml(html);
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

interface PostCardTagsProps {
  posts?: PostWithTagSummary[];
  tags?: Tag[];
}

export default function PostCardTags({
  posts = [],
  tags = [],
}: PostCardTagsProps) {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const router = useRouter();

  const filtered =
    selectedTag === null
      ? posts
      : posts.filter((post) =>
          (post.tags || "")
            .toLowerCase()
            .split(",")
            .map((tag) => tag.trim())
            .includes(selectedTag.toLowerCase())
        );

  if (!posts.length) {
    return <p className={styles.empty}>Tidak ada post.</p>;
  }

  return (
    <section className={styles.postList}>
      <div className={styles.categoryButtons}>
        <button
          className={selectedTag === null ? styles.active : ""}
          onClick={() => setSelectedTag(null)}
        >
          All moods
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
          const imageSrc = resolveImage(post.featured_image);
          const categorySlug = post.category_slug || null;
          const summary = post.excerpt?.trim()
            ? excerpt(post.excerpt, 150)
            : excerpt(post.content || "", 150);

          return (
            <article
              key={post.id}
              className={styles.card}
              role="link"
              tabIndex={0}
              onClick={() => router.push(`/posts/${post.id}`)}
            >
              <div className={styles.imageWrapper}>
                <Image
                  src={imageSrc}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: "cover" }}
                />
              </div>

              <div className={styles.content}>
                {post.category_name && categorySlug && (
                  <Link
                    href={`/category/${categorySlug}`}
                    className={styles.category}
                    onClick={(event: { stopPropagation(): void }) =>
                      event.stopPropagation()
                    }
                  >
                    {post.category_name}
                  </Link>
                )}

                <h3>{post.title}</h3>
                <p>{summary}</p>
                <span className={styles.readMore}>Trace this feeling</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
