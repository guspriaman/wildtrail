import CategoryPostList from "@/src/components/post/CategoryPostList";
import styles from "@/src/app/shared/TaxonomyLanding.module.scss";
import type { PostWithMetrics } from "@/src/types/content";

interface CategoryPageClientProps {
  posts: PostWithMetrics[];
  categoryName: string;
}

export default function CategoryPageClient({
  posts,
  categoryName,
}: CategoryPageClientProps) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroMain}>
          <span className={styles.eyebrow}>Landscape Desk</span>
          <h1 className={styles.title}>{categoryName}</h1>
          <p className={styles.description}>
            Ada medan yang mengundang langkah, ada garis cakrawala yang mengundang renung.
            Di desk {categoryName}, setiap cerita dipilih untuk memperpanjang napas pembaca
            di hadapan alam yang lebih luas dari dirinya sendiri.
          </p>
        </div>

        <aside className={styles.heroAside}>
          <span className={styles.asideLabel}>Editorial Mood</span>
          <h2 className={styles.asideTitle}>Baca perlahan, seperti menapak jalur yang baik.</h2>
          <p className={styles.asideText}>
            Kategori ini merangkum kisah-kisah yang berpijak pada lanskap sejenis agar
            pengalaman membaca terasa utuh, jernih, dan penuh resonansi.
          </p>
          <div className={styles.stats}>
            <div className={styles.statCard}>
              <strong>{posts.length}</strong>
              <span>stories in this desk</span>
            </div>
            <div className={styles.statCard}>
              <strong>Slow</strong>
              <span>reading tempo</span>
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
