"use client";

import { useEffect, useState } from "react";
import TagSidebarPostsV2 from "@/src/components/post/TagSidebarPostsV2";
import TravelPostGrid from "../post/TravelPostGrid";
import styles from "./UpdatesWithSidebar.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

export default function UpdatesWithSidebar() {
  const [allPosts, setAllPosts] = useState<PostWithMetrics[]>([]);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const resPosts = await fetch("/api/posts/published", {
          cache: "no-store",
        });

        const postsData: PostWithMetrics[] = await resPosts.json();

        if (!active) return;
        setAllPosts(Array.isArray(postsData) ? postsData : []);
      } catch (error) {
        console.error("Gagal load data:", error);
        if (!active) return;
        setAllPosts([]);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.mainLayout}>
      <div className={styles.leftContent}>
        <TravelPostGrid posts={allPosts} />
      </div>

      <aside className={styles.rightSidebar}>
        <TagSidebarPostsV2 />
      </aside>
    </div>
  );
}
