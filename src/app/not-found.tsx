import Link from "next/link";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <span className={styles.eyebrow}>404 / Not Found</span>
        <h1 className={styles.title}>Halaman yang kamu cari tidak ditemukan.</h1>
        <p className={styles.description}>
          Tautan ini mungkin sudah berubah, dihapus, atau belum tersedia. Kamu bisa
          kembali ke halaman utama, membuka arsip cerita, atau menjelajah kategori alam
          yang sudah kami kurasi.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.action}>
            Kembali ke Home
          </Link>
          <Link href="/posts" className={styles.actionSecondary}>
            Buka Semua Stories
          </Link>
        </div>
      </section>
    </main>
  );
}
