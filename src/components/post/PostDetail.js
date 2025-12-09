"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./PostDetail.module.scss";

export default function PostDetail({ post }) {
  return (
    <article className={styles.wrapper}>

      {post.featured_image && (
        <div className={styles.featuredImage}>
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            style={{ objectFit: "cover" }}
            priority
          />
        </div>
      )}

      <h1 className={styles.title}>{post.title}</h1>

      <div className={styles.categoryWrapper}>
        <strong>Category:</strong>

        {post.category_slug ? (
          <Link
            href={`/category/${post.category_slug}`}
            className={styles.category}
          >
            {post.category_name}
          </Link>
        ) : (
          <p className={styles.empty}>Tidak ada kategori</p>
        )}
      </div>

      <div className={styles.tagsWrapper}>
        <strong>Tags:</strong>

        {post.tags.length > 0 ? (
          <div className={styles.tagsList}>
            {post.tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/tags/${tag.slug}`}
                className={styles.tag}
              >
                {tag.name}
              </Link>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>Tidak ada tag</p>
        )}
      </div>

      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}