"use client";

import { useEffect, useState, useCallback } from "react";
import TagSidebarPostsV2 from "@/src/components/post/TagSidebarPostsV2";
import TravelPostGrid from "../post/TravelPostGrid";
import styles from "./UpdatesWithSidebar.module.scss";

export default function UpdatesWithSidebar() {
  const [allPosts, setAllPosts] = useState([]);
  const [allTags, setAllTags] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [resPosts, resTags] = await Promise.all([
        fetch("/api/posts/published", { cache: "no-store" }),
        fetch("/api/tags", { cache: "no-store" }),
      ]);

      const postsData = await resPosts.json();
      const tagsData = await resTags.json();

      setAllPosts(Array.isArray(postsData) ? postsData : []);
      setAllTags(Array.isArray(tagsData?.data) ? tagsData.data : []);
    } catch (err) {
      console.error("Gagal load data:", err);
      setAllPosts([]);
      setAllTags([]);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className={styles.mainLayout}>
      <div className={styles.leftContent}>
        <TravelPostGrid posts={allPosts} />
      </div>

      <aside className={styles.rightSidebar}>
        <TagSidebarPostsV2 posts={allPosts} tags={allTags} />
      </aside>
    </div>
  );
}
