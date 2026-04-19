"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./PostCardList.module.scss";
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

function excerpt(html = "", limit = 150): string {
  const text = stripHtml(html);
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

interface PostCardListProps {
  posts?: PostWithMetrics[];
}

export default function PostCardList({ posts = [] }: PostCardListProps) {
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
              onKeyDown={(event: { key: string }) => {
                if (event.key === "Enter") {
                  router.push(`/posts/${post.id}`);
                }
              }}
            >
              <div className={styles.imageWrapper}>
                <Image
                  src={imageSrc}
                  alt={post.title || "Untitled Post"}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: "cover" }}
                  priority={index < 3}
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

                <h3 className={styles.title}>{post.title || "Untitled Post"}</h3>

                <div className={styles.meta}>
                  <span>{post.likes ?? 0} appreciations</span>
                  <span>{post.comment_count ?? 0} notes</span>
                </div>

                <p className={styles.description}>{summary}</p>

                <span className={styles.button}>Continue the journey</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
