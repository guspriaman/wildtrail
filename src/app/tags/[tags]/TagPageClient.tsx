import CategoryPostList from "@/src/components/post/CategoryPostList";
import styles from "@/src/app/shared/TaxonomyLanding.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

interface TagPageClientProps {
  posts: PostWithMetrics[];
  tagName: string;
}

export default function TagPageClient({ posts, tagName }: TagPageClientProps) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroMain}>
          <span className={styles.eyebrow}>Tag Route</span>
          <h1 className={styles.title}>{tagName}</h1>
          <p className={styles.description}>
            Tag ini adalah jejak halus yang mempertemukan lanskap dengan suasana.
            Kadang ia terasa seperti rayuan angin di puncak, kadang seperti bisik ombak
            yang menyuruhmu pulang dengan hati yang lebih lapang.
          </p>
        </div>

        <aside className={styles.heroAside}>
          <span className={styles.asideLabel}>Meaning Line</span>
          <h2 className={styles.asideTitle}>Apa yang kau cari di alam, sering kali juga sedang mencarimu.</h2>
          <p className={styles.asideText}>
            Gunakan halaman ini untuk menelusuri cerita-cerita yang bertemu pada satu
            rasa, satu kata, atau satu musim yang diam-diam menyimpan makna hidup.
          </p>
          <div className={styles.stats}>
            <div className={styles.statCard}>
              <strong>{posts.length}</strong>
              <span>stories under this tag</span>
            </div>
            <div className={styles.statCard}>
              <strong>Subtle</strong>
              <span>editorial mood</span>
            </div>
          </div>
        </aside>
      </section>

      <section className={styles.listing}>
        <CategoryPostList posts={posts} />
      </section>
    </main>
  );
}
