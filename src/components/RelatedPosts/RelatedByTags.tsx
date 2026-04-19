"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./RelatedByTags.module.scss";
import type { RelatedPostsResponse } from "@/src/types/api";
import type { RelatedPost } from "@/src/types/content";

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function summarize(content = "", limit = 150): string {
  const text = stripHtml(content).trim();
  return text.length > limit ? `${text.slice(0, limit).trim()}...` : text;
}

interface RelatedByTagsProps {
  postId: number | string;
}

export default function RelatedByTags({ postId }: RelatedByTagsProps) {
  const [posts, setPosts] = useState<RelatedPost[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch(`/api/posts/related?postId=${postId}`);
        const json: RelatedPostsResponse = await res.json();
        if (!active) return;
        setPosts(Array.isArray(json?.tags) ? json.tags : []);
      } catch (error) {
        console.log("Gagal load Related By Tags:", error);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [postId]);

  if (!posts.length) return null;

  return (
    <section className={styles.related}>
      <div className={styles.header}>
        <p className={styles.kicker}>Echoes nearby</p>
        <h3 className={styles.title}>Stories shaped by a similar mood</h3>
      </div>

      <div className={styles.cardsWrapper}>
        {posts.map((post, index) => {
          const title = post.title || "Untitled Post";
          const content = post.content || "";
          const imageSrc = post.featured_image || "/placeholder.jpg";
          const categoryName =
            post.category_name || (post as { category?: string }).category || "-";

          return (
            <div key={post.id ?? `tag-${index}`} className={styles.card}>
              <div className={styles.imageWrapper}>
                <Image
                  src={imageSrc}
                  alt={title}
                  fill
                  style={{ objectFit: "cover" }}
                />
              </div>

              <div className={styles.content}>
                {categoryName !== "-" && (
                  <p className={styles.categories}>
                    <span className={styles.category}>{categoryName}</span>
                  </p>
                )}

                <Link href={`/posts/${post.id}`}>
                  <h3 className={styles.postTitle}>{title}</h3>
                </Link>

                <p className={styles.description}>{summarize(content)}</p>
                <Link href={`/posts/${post.id}`} className={styles.readMore}>
                  Open this reflection
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
