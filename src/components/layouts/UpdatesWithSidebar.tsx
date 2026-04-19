"use client";

import TagSidebarPostsV2 from "@/src/components/post/TagSidebarPostsV2";
import TravelPostGrid from "../post/TravelPostGrid";
import styles from "./UpdatesWithSidebar.module.scss";
import type { PostWithMetrics, Tag } from "@/src/types/content";

interface UpdatesWithSidebarProps {
  posts?: PostWithMetrics[];
  tags?: Tag[];
}

export default function UpdatesWithSidebar({
  posts = [],
  tags = [],
}: UpdatesWithSidebarProps) {

  return (
    <div className={styles.mainLayout}>
      <div className={styles.leftContent}>
        <TravelPostGrid posts={posts} />
      </div>

      <aside className={styles.rightSidebar}>
        <TagSidebarPostsV2 initialPosts={posts} initialTags={tags} />
      </aside>
    </div>
  );
}
