"use client";

import { useEffect, useState } from "react";
import PostCardList from "@/src/components/post/PostCardList";
import UpdatesWithSidebar from "@/src/components/layouts/UpdatesWithSidebar";
import BlogCardList from "@/src/components/post/BlogCardList";
import styles from "./PostsPage.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

export default function Posts() {
  const [posts, setPosts] = useState<PostWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      try {
        const res = await fetch("/api/posts/published");
        const data: PostWithMetrics[] = await res.json();
        if (!active) return;
        setPosts(Array.isArray(data) ? data : []);
      } catch {
        if (!active) return;
        setPosts([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className={styles.loading}>Loading posts...</p>;
  }

  return (
    <>
      <section className={`${styles.section} ${styles.featured}`}>
        <div className={styles.sectionHeader}>
          <h2>Explore Adventures</h2>
          <p>Discover hidden destinations, stories, and unforgettable journeys.</p>
        </div>

        <PostCardList posts={posts} />
      </section>

      <section className={`${styles.section} ${styles.blog}`}>
        <div className={styles.sectionHeader}>
          <h2>Travel Stories</h2>
          <p>Experience nature through words and moments from our explorers.</p>
        </div>

        <BlogCardList posts={posts} />
      </section>

      <section className={`${styles.section} ${styles.updates}`}>
        <div className={styles.sectionHeader}>
          <h2>Latest Updates</h2>
          <p>Fresh articles, guides, and tips for your next adventure.</p>
        </div>

        <UpdatesWithSidebar />
      </section>
    </>
  );
}
