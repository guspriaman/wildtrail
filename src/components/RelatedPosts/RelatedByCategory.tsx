"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./RelatedByCategory.module.scss";
import type { RelatedPostsResponse } from "@/src/types/api";
import type { RelatedPost } from "@/src/types/content";

interface RelatedByCategoryProps {
  postId: number | string;
}

export default function RelatedByCategory({
  postId,
}: RelatedByCategoryProps) {
  const [posts, setPosts] = useState<RelatedPost[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch(`/api/posts/related?postId=${postId}`);
        const json: RelatedPostsResponse = await res.json();
        if (!active) return;
        setPosts(Array.isArray(json?.category) ? json.category : []);
      } catch (error) {
        console.log("Gagal load RelatedByCategory:", error);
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
      <h3 className={styles.title}>Artikel dari Kategori yang Sama</h3>

      <div className={styles.cardsWrapper}>
        {posts.map((post, index) => {
          const title = post.title || "Untitled";
          const content =
            (post as { description?: string }).description || post.content || "";
          const imageSrc = post.featured_image || "/placeholder.jpg";
          const categoryName =
            post.category_name ||
            (post as { category?: string }).category ||
            (post as { categoryTitle?: string }).categoryTitle ||
            "-";

          return (
            <div key={post.id ?? `cat-${index}`} className={styles.card}>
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

                <div
                  className={styles.description}
                  dangerouslySetInnerHTML={{
                    __html:
                      content.length > 150
                        ? `${content.substring(0, 150)}...`
                        : content,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
