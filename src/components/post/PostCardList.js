"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./PostCardList.module.scss";

export default function PostCardList({ posts = [] }) {
  return (
    <section className={styles.postList}>
      <div className={styles.cardsWrapper}>
        {posts.length === 0 ? (
          <p className={styles.empty}>Tidak ada post.</p>
        ) : (
          posts.map((post, index) => {
            const id = post?.id;
            const title = post?.title || "Untitled Post";
            const content = post?.content || "";
            const imageSrc = post?.featured_image || "/placeholder.jpg";

            const categoryName =
              post.category_name ||
              post.category ||
              post.categoryTitle ||
              "-";

            const categorySlug =
              post.category_slug ||
              (categoryName !== "-"
                ? categoryName.toLowerCase().replace(/\s+/g, "-")
                : "");

            return (
              <div key={id ?? `post-${index}`} className={styles.card}>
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
                      <Link
                        href={`/category/${categorySlug}`}
                        className={styles.category}
                      >
                        {categoryName}
                      </Link>
                    </p>
                  )}

                  <h3>{title}</h3>

                  <div
                    className={styles.description}
                    dangerouslySetInnerHTML={{
                      __html:
                        content.length > 150
                          ? content.substring(0, 150) + "..."
                          : content,
                    }}
                  />

                  {id ? (
                    <Link href={`/posts/${id}`} className={styles.button}>
                      Read More
                    </Link>
                  ) : (
                    <span className={styles.disabledButton}>
                      ID tidak tersedia
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}