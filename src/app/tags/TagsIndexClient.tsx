import CategoryPostList from "@/src/components/post/CategoryPostList";
import styles from "@/src/app/shared/TaxonomyLanding.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

interface TagsIndexClientProps {
  posts: PostWithMetrics[];
}

export default function TagsIndexClient({ posts }: TagsIndexClientProps) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroMain}>
          <span className={styles.eyebrow}>Topic Atlas</span>
          <h1 className={styles.title}>Tag yang memetakan mood, musim, dan medan.</h1>
          <p className={styles.description}>
            Di sini, tag bukan sekadar label. Ia adalah arah angin kecil yang
            menuntun pembaca menuju ombak, kabut, puncak, savana, atau rimba yang
            paling sedang mereka rindukan.
          </p>
        </div>

        <aside className={styles.heroAside}>
          <span className={styles.asideLabel}>Field Guide</span>
          <h2 className={styles.asideTitle}>Pilih tema, biarkan cerita datang mendekat.</h2>
          <p className={styles.asideText}>
            Gunakan halaman ini untuk membaca dengan lebih intuitif: lewat terrain,
            musim, cahaya, dan suasana, bukan sekadar kronologi publikasi.
          </p>
          <div className={styles.stats}>
            <div className={styles.statCard}>
              <strong>{posts.length}</strong>
              <span>published stories</span>
            </div>
            <div className={styles.statCard}>
              <strong>100+</strong>
              <span>tag pathways</span>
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
