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
    excerpt?: string | null;
    author_name?: string | null;
    publish_at?: string | null;
    created_at?: string;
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

function formatDate(value?: string | null): string {
  if (!value) return "Recently published";

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default function PostDetail({ post }: PostDetailProps) {
  if (!post) return null;

  const {
    title,
    featured_image,
    content,
    excerpt,
    author_name,
    publish_at,
    created_at,
    category_name,
    category_slug,
    tags = [],
  } = post;

  return (
    <article className={styles.wrapper}>
      <div className={styles.articleHero}>
        <div className={styles.heroMeta}>
          {category_slug ? (
            <Link href={`/category/${category_slug}`} className={styles.category}>
              {category_name}
            </Link>
          ) : (
            <span className={styles.categoryMuted}>Editorial Feature</span>
          )}

          <div className={styles.metaLine}>
            <span>{author_name || "WildTrail Desk"}</span>
            <span>{formatDate(publish_at || created_at)}</span>
          </div>
        </div>

        <h1 className={styles.title}>{title}</h1>
        {excerpt ? <p className={styles.excerpt}>{excerpt}</p> : null}
        <p className={styles.standfirst}>
          Ada perjalanan yang mengubah peta, dan ada perjalanan yang mengubah batin.
          WildTrail menulis keduanya dengan langkah yang pelan, visual yang jernih,
          dan hormat yang utuh pada alam.
        </p>
      </div>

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

      <div className={styles.tagsWrapper}>
        <strong>Filed under</strong>
        {tags.length > 0 ? (
          <div className={styles.tagsList}>
            {tags.map((tag) => (
              <Link key={tag.slug} href={`/tags/${tag.slug}`} className={styles.tag}>
                {tag.name}
              </Link>
            ))}
          </div>
        ) : (
          <span className={styles.empty}>No landscape markers assigned yet</span>
        )}
      </div>

      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: content || "" }}
      />
    </article>
  );
}
