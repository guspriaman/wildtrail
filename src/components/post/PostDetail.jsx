'use client';

import Image from "next/image";
import Link from "next/link";
import styles from "./PostDetail.module.scss";

/* ==========================
   HELPERS
========================== */
const resolveImage = (src) => {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http") || src.startsWith("/")) return src;
  return `/${src}`;
};

/* ==========================
   COMPONENT
========================== */
export default function PostDetail({ post }) {
  if (!post) return null;

  const {
    title,
    featured_image,
    content,
    category_name,
    category_slug,
    tags = [],
  } = post;

  return (
    <article className={styles.wrapper}>
      {/* =====================
          FEATURED IMAGE
      ===================== */}
      <div className={styles.featuredImage}>
        <Image
          src={resolveImage(featured_image)}
          alt={title || "Post image"}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
      </div>

      {/* =====================
          TITLE
      ===================== */}
      <h1 className={styles.title}>{title}</h1>

      {/* =====================
          CATEGORY
      ===================== */}
      <div className={styles.categoryWrapper}>
        <strong>Category:</strong>{" "}
        {category_slug ? (
          <Link href={`/category/${category_slug}`} className={styles.category}>
            {category_name}
          </Link>
        ) : (
          <span className={styles.empty}>Tidak ada kategori</span>
        )}
      </div>

      {/* =====================
          TAGS
      ===================== */}
      <div className={styles.tagsWrapper}>
        <strong>Tags:</strong>{" "}
        {tags.length > 0 ? (
          <div className={styles.tagsList}>
            {tags.map((tag) => (
              <Link key={tag.slug} href={`/tags/${tag.slug}`} className={styles.tag}>
                {tag.name}
              </Link>
            ))}
          </div>
        ) : (
          <span className={styles.empty}>Tidak ada tag</span>
        )}
      </div>

      {/* =====================
          CONTENT
      ===================== */}
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </article>
  );
}
