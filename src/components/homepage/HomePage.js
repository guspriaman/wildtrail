"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import styles from "./HomePage.module.scss";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function HomePage({ posts = [] }) {
  const categoryTarget = "homepage";

  // FILTER seperti sebelumnya (logika sama persis)
  const normalizedPosts = posts.map((post) => {
    const categoryName =
      post.category_name ||
      post.category ||
      post.categoryTitle ||
      post.category_label ||
      "";

    const categorySlug =
      post.category_slug ||
      post.categorySlug ||
      (categoryName ? categoryName.toLowerCase().replace(/\s+/g, "-") : "");

    return {
      ...post,
      title: post.title?.trim() || "Untitled Post",
      slug: post.slug?.toLowerCase() || "",
      category_name: categoryName,
      category_slug: categorySlug,
    };
  });

  const filteredPosts = normalizedPosts.filter((post) => {
    if (
      post.category_slug === categoryTarget ||
      post.category_name.toLowerCase() === categoryTarget
    ) {
      return true;
    }

    if (
      post.slug.includes(categoryTarget) ||
      post.title.toLowerCase().includes(categoryTarget)
    ) {
      return true;
    }

    return false;
  });

  return (
    <section className={styles.homePage}>
      <div className={styles.cardsWrapper}>
        <Swiper
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          spaceBetween={20}
          slidesPerView={1}
          className="mySwiper"
        >
          {filteredPosts.map((post, idx) => {
            const imageSrc =
              post.featured_image?.trim() !== "" && post.featured_image
                ? post.featured_image
                : "/placeholder.jpg";

            return (
              <SwiperSlide key={idx}>
                <div className={styles.card}>
                  <div className={styles.imageWrapper}>
                    <Image src={imageSrc} alt={post.title} fill />
                  </div>

                  <div className={styles.content}>
                    <div className={styles.category}>{post.category_name}</div>

                    <h3 className={styles.postTitle}>{post.title}</h3>

                    <div
                      className={styles.description}
                      dangerouslySetInnerHTML={{
                        __html: post.content?.substring(0, 140) + "...",
                      }}
                    />
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
}
