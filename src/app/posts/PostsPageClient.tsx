import PostCardList from "@/src/components/post/PostCardList";
import UpdatesWithSidebar from "@/src/components/layouts/UpdatesWithSidebar";
import BlogCardList from "@/src/components/post/BlogCardList";
import styles from "./PostsPage.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

interface PostsPageClientProps {
  posts: PostWithMetrics[];
  searchQuery?: string;
}

export default function PostsPageClient({
  posts,
  searchQuery = "",
}: PostsPageClientProps) {

  return (
    <>
      <section className={`${styles.section} ${styles.featured}`}>
        <div className={styles.sectionHeader}>
          <span className={styles.eyebrow}>
            {searchQuery ? "Search Journal" : "Open Journal"}
          </span>
          <h2>
            {searchQuery
              ? `Routes and reflections for "${searchQuery}"`
              : "Explore the latest trails and tides"}
          </h2>
          <p>
            {searchQuery
              ? "A curated reading trail shaped by the keyword you followed into the archive."
              : "Fresh dispatches from coastlines, ridgelines, forest paths, and quieter roads into the open."}
          </p>
        </div>

        <PostCardList posts={posts} />
      </section>

      <section className={`${styles.section} ${styles.blog}`}>
        <div className={styles.sectionHeader}>
          <span className={styles.eyebrow}>Feature Desk</span>
          <h2>Longer reads from the field</h2>
          <p>
            Essays, reflective journeys, and slower encounters with prakriti,
            written for readers who prefer depth over hurry.
          </p>
        </div>

        <BlogCardList posts={posts} />
      </section>

      <section className={`${styles.section} ${styles.updates}`}>
        <div className={styles.sectionHeader}>
          <span className={styles.eyebrow}>Trail Radar</span>
          <h2>Fresh notes, guides, and nearby moods</h2>
          <p>
            A mixed desk of recent stories, practical route notes, and themed
            side paths for readers still deciding where to wander next.
          </p>
        </div>

        <UpdatesWithSidebar posts={posts} />
      </section>
    </>
  );
}
