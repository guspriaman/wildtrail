"use client";

import { useEffect, useState, useCallback } from "react";
import TagSidebarPosts from "@/src/components/post/TagSidebarPosts";
import PostCardList from "../post/PostCardList";
import styles from "./UpdatesWithSidebar.module.scss";

export default function UpdatesWithSidebar() {
  const [allPosts, setAllPosts] = useState([]);
  const [allTags, setAllTags] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [resPosts, resTags] = await Promise.all([
        fetch("/api/posts", { cache: "no-store" }),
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
      {/* LEFT CONTENT */}
      <div className={styles.leftContent}>
        <PostCardList posts={allPosts} />
      </div>

      {/* RIGHT SIDEBAR */}
      <div className={styles.rightSidebar}>
        <TagSidebarPosts posts={allPosts} tags={allTags} />
      </div>
    </div>
  );
}
