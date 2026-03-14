"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./PostDetail.module.scss";

type DetailTag = {
  name: string;
  slug: string;
};

interface PostDetailProps {
  post: {
    title?: string | null;
    featured_image?: string | null;
    content?: string | null;
    category_name?: string | null;
    category_slug?: string | null;
    tags?: DetailTag[];
  } | null;
}

function resolveImage(src?: string | null): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http") || src.startsWith("/")) return src;
  return `/${src}`;
}

export default function PostDetail({ post }: PostDetailProps) {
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

      <h1 className={styles.title}>{title}</h1>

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

      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: content || "" }}
      />
    </article>
  );
}
