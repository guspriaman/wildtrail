"use client";

import TagSidebarPosts from "@/src/components/post/TagSidebarPosts";
import styles from "./UpdatesWithSidebar.module.scss";
import PostCardList from "../post/PostCardList";

export default function UpdatesWithSidebar() {
  return (
    <div className={styles.mainLayout}>
      <div className={styles.leftContent}>
        <PostCardList />
      </div>

      <div className={styles.rightSidebar}>
        <TagSidebarPosts />
      </div>
    </div>
  );
}
