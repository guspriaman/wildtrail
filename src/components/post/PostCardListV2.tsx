"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./PostCardListV2.module.scss";
import type { Category, PostWithTagSummary } from "@/src/types/content";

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

function slugify(text = ""): string {
  return text.toLowerCase().trim().replace(/\s+/g, "-");
}

interface PostCardListV2Props {
  posts?: PostWithTagSummary[];
  categories?: Category[];
}

export default function PostCardListV2({
  posts = [],
  categories = [],
}: PostCardListV2Props) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const router = useRouter();

  const filtered =
    selectedCategory === null
      ? posts
      : posts.filter((post) => post.category_name === selectedCategory);

  if (!posts.length) {
    return <p className={styles.empty}>Tidak ada post.</p>;
  }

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
          {categories.map((category) => (
            <button
              key={category.id}
              className={
                selectedCategory === category.name ? styles.active : ""
              }
              onClick={() => setSelectedCategory(category.name)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.cardsWrapper}>
        {filtered.map((post) => {
          const imageSrc = resolveImage(post.featured_image);
          const categorySlug = post.category_name
            ? slugify(post.category_name)
            : null;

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
                <p>{excerpt(post.content || "")}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
