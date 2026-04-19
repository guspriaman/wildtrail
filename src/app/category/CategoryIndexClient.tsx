import CategoryPostList from "@/src/components/post/CategoryPostList";
import styles from "@/src/app/shared/TaxonomyLanding.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

interface CategoryIndexClientProps {
  posts: PostWithMetrics[];
}

export default function CategoryIndexClient({
  posts,
}: CategoryIndexClientProps) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroMain}>
          <span className={styles.eyebrow}>Editorial Categories</span>
          <h1 className={styles.title}>Ruang-ruang alam yang menyusun arah baca.</h1>
          <p className={styles.description}>
            Dari gunung yang meminjamkan kabut, pantai yang mengajari jeda, hingga hutan
            yang menyimpan bunyi paling pelan, tiap kategori di WildTrail adalah pintu
            menuju lanskap yang berbeda namun tetap berpulang pada prakriti.
          </p>
        </div>

        <aside className={styles.heroAside}>
          <span className={styles.asideLabel}>Reading Note</span>
          <h2 className={styles.asideTitle}>Masuk lewat bentang, bukan lewat bising.</h2>
          <p className={styles.asideText}>
            Halaman ini disusun seperti meja redaksi alam: terarah, ringan, dan mudah
            dicerna pembaca yang ingin menemukan jalur pulangnya pada lanskap.
          </p>
          <div className={styles.stats}>
            <div className={styles.statCard}>
              <strong>{posts.length}</strong>
              <span>stories in the archive</span>
            </div>
            <div className={styles.statCard}>
              <strong>6</strong>
              <span>landscape desks</span>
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
