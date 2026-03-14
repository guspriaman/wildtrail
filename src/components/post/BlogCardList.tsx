"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./BlogCardList.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

function resolveImage(src?: string | null): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function excerpt(html = "", limit = 120): string {
  const text = stripHtml(html);
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

function slugify(text = ""): string {
  return text.toLowerCase().trim().replace(/\s+/g, "-");
}

interface BlogCardListProps {
  posts?: PostWithMetrics[];
}

export default function BlogCardList({ posts = [] }: BlogCardListProps) {
  const router = useRouter();

  if (!posts.length) {
    return <p className={styles.empty}>Tidak ada post.</p>;
  }

  return (
    <section className={styles.blogList}>
      {posts.map((post, index) => {
        if (!post?.id) return null;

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
            onKeyDown={(event: { key: string }) =>
              event.key === "Enter" && router.push(`/posts/${post.id}`)
            }
          >
            <div className={styles.thumb}>
              <Image
                src={resolveImage(post.featured_image)}
                alt={post.title || "Untitled Post"}
                fill
                priority={index < 2}
                sizes="200px"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div className={styles.body}>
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

              <h3>{post.title || "Untitled Post"}</h3>

              <div className={styles.meta}>
                <span>Like {post.likes ?? 0}</span>
                <span>Komentar {post.comment_count ?? 0}</span>
              </div>

              <p>{excerpt(post.content || "")}</p>

              <span className={styles.readMore}>Read More</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
