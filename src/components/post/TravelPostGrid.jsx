"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./TravelPostGrid.module.scss";

/* ================= HELPERS ================= */
function resolveImage(src) {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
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
export default function TravelPostGrid({ posts = [] }) {
    const router = useRouter();

  if (!posts.length) {
    return (
      <section className={styles.postList}>
        <p className={styles.empty}>Tidak ada post.</p>
      </section>
    );
  }

  return (
    <section className={styles.postList}>
      <div className={styles.cardsWrapper}>
        {posts.map((post, index) => {
          if (!post?.id) return null;

          const {
            id,
            title = "Untitled Post",
            content = "",
            featured_image,
            category_name,
            likes = 0,
            comment_count = 0,
          } = post;

          const imageSrc = resolveImage(featured_image);
          const categorySlug = category_name
            ? slugify(category_name)
            : null;

          return (
            <article
              key={id}
              className={styles.card}
              role="link"
              tabIndex={0}
              onClick={() => router.push(`/posts/${id}`)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  router.push(`/posts/${id}`);
                }
              }}
            >
              {/* IMAGE */}
              <div className={styles.imageWrapper}>
                <Image
                  src={imageSrc}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: "cover" }}
                  priority={index < 3}
                />
              </div>

              {/* CONTENT */}
              <div className={styles.content}>
                {category_name && (
                  <Link
                    href={`/category/${categorySlug}`}
                    className={styles.category}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {category_name}
                  </Link>
                )}

                <h3 className={styles.title}>{title}</h3>

                <div className={styles.meta}>
                  <span>👍 {likes}</span>
                  <span>💬 {comment_count}</span>
                </div>

                <p className={styles.description}>
                  {excerpt(content)}
                </p>

                <span className={styles.button}>
                  Read More →
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
