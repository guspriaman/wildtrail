"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./RelatedByCategory.module.scss";

export default function RelatedByCategory({ postId }) {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/posts/related?postId=${postId}`);
        const json = await res.json();
        setPosts(json?.category || []);
      } catch (e) {
        console.log("Gagal load RelatedByCategory:", e);
      }
    }
    load();
  }, [postId]);

  if (!posts.length) return null;

  return (
    <section className={styles.related}>
      <h3 className={styles.title}>Artikel dari Kategori yang Sama</h3>

      <div className={styles.cardsWrapper}>
        {posts.map((post, index) => {
          const id = post?.id;
          const title = post?.title || "Untitled";
          const content = post?.description || post?.content || "";
          const imageSrc = post?.featured_image || "/placeholder.jpg";
          const categoryName =
            post.category_name || post.category || post.categoryTitle || "-";

          return (
            <div key={id ?? `cat-${index}`} className={styles.card}>
              {/* GAMBAR KIRI */}
              <div className={styles.imageWrapper}>
                <Image
                  src={imageSrc}
                  alt={title}
                  fill
                  style={{ objectFit: "cover" }}
                />
              </div>

              {/* TEKS KANAN */}
              <div className={styles.content}>
                {categoryName !== "-" && (
                  <p className={styles.categories}>
                    <span className={styles.category}>{categoryName}</span>
                  </p>
                )}

                <Link href={`/posts/${id}`}>
                  <h3 className={styles.postTitle}>{title}</h3>
                </Link>

                <div
                  className={styles.description}
                  dangerouslySetInnerHTML={{
                    __html:
                      content.length > 150
                        ? content.substring(0, 150) + "..."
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
