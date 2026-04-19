"use client";
import Link from "next/link";
import Header from "@/src/components/header/Header";
import Footer from "@/src/components/footer/Footer";
import UpdatesWithSidebar from "../components/layouts/UpdatesWithSidebar";
import PostCardTags from "../components/post/PostCardTags";
import HomepageContent from "@/src/components/homepages/HomepageContent";
import PinnedPostsShowcase from "@/src/components/post/PinnedPostsShowcase";
import StoriesReels from "../components/StoriesReels/StoriesReels";
import PostCardListV2 from "../components/post/PostCardListV2";
import styles from "./HomePage.module.scss";
import type { Category, PostWithTagSummary, Tag } from "@/src/types/content";
import type { PublishedStory } from "@/src/lib/public-content";
import type { HomepageRecord, PinnedPostRecord } from "@/src/types/content";

interface HomePageClientProps {
  posts: PostWithTagSummary[];
  categories: Category[];
  tags: Tag[];
  homepageItems: HomepageRecord[];
  stories: PublishedStory[];
  pinnedItems: PinnedPostRecord[];
}

export default function HomePageClient({
  posts,
  categories,
  tags,
  homepageItems,
  stories,
  pinnedItems,
}: HomePageClientProps) {

  return (
    <div className={styles.page}>
      <Header />
      <div className={styles.mastheadSpacing} />
      <HomepageContent items={homepageItems} />
      <section className={styles.introBand}>
        <div className={styles.introLead}>
          <span>Front Page</span>
          <h2>Trails, coastlines, forests, and slower journeys in one curated flow.</h2>
          <p>
            WildTrail menggabungkan artikel alam, sorotan visual, dan pembacaan tematik
            supaya homepage terasa seperti cover majalah digital untuk pembaca yang rindu ruang terbuka.
          </p>
        </div>

        <div className={styles.introMeta}>
          <div className={styles.metaCard}>
            <span>Published</span>
            <strong>{posts.length}</strong>
            <p>Stories ready to explore across categories and tags.</p>
          </div>
          <div className={styles.metaCard}>
            <span>Coverage</span>
            <strong>{categories.length}</strong>
            <p>Curated category desks shaping each editorial lane.</p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionLead}>
            <span>Pinned Showcase</span>
            <h2>Editor&apos;s nature picks</h2>
            <p>
              Pilihan utama dari puncak berkabut, pantai sunyi, teluk jernih, dan
              jalur hutan yang paling kuat secara visual minggu ini.
            </p>
          </div>
        </div>
        <PinnedPostsShowcase items={pinnedItems} />
      </section>

      <section className={`${styles.section} ${styles.sectionMuted}`}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionLead}>
            <span>Short Form</span>
            <h2>Nature in motion</h2>
            <p>
              Reel-style stories untuk pembaca yang ingin melihat suasana alam secara cepat
              sebelum masuk ke artikel penuh.
            </p>
          </div>
          <Link href="/posts" className={styles.sectionLink}>
            Open all stories
          </Link>
        </div>
        <StoriesReels stories={stories} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionLead}>
            <span>Latest Desk</span>
            <h2>Fresh stories by landscape</h2>
            <p>
              Jelajahi artikel terbaru berdasarkan lanskap agar pembaca bisa masuk
              lewat jalur alam yang paling relevan.
            </p>
          </div>
          <Link href="/category" className={styles.sectionLink}>
            Browse categories
          </Link>
        </div>
        <PostCardListV2 posts={posts} categories={categories} />
      </section>

      <section className={`${styles.section} ${styles.sectionMuted}`}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionLead}>
            <span>Travel Desk</span>
            <h2>Field notes and slower routes</h2>
            <p>
              Kombinasi grid artikel utama dan sidebar tematik untuk menghadirkan
              rasa eksplorasi alam yang lebih hidup di homepage.
            </p>
          </div>
        </div>
        <UpdatesWithSidebar posts={posts} tags={tags} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionLead}>
            <span>Topic Index</span>
            <h2>Explore by terrain and mood</h2>
            <p>
              Masuk lewat tag, musim, dan lokasi untuk menemukan cerita yang lebih spesifik
              tentang gunung, pantai, hutan, dan lanskap terbuka lain.
            </p>
          </div>
          <Link href="/tags" className={styles.sectionLink}>
            Open tags index
          </Link>
        </div>
        <PostCardTags posts={posts} tags={tags} />
      </section>
      <Footer />
    </div>
  );
}
