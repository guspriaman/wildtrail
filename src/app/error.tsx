"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "./error.module.scss";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
    document.title = "Something went wrong | WildTrail";

    let robotsMeta = document.querySelector(
      'meta[name=\"robots\"][data-wildtrail-error=\"true\"]'
    ) as HTMLMetaElement | null;

    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.name = "robots";
      robotsMeta.content = "noindex, nofollow";
      robotsMeta.dataset.wildtrailError = "true";
      document.head.appendChild(robotsMeta);
    }

    return () => {
      robotsMeta?.remove();
    };
  }, [error]);

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <span className={styles.eyebrow}>500 / Error</span>
        <h1 className={styles.title}>Terjadi kendala saat memuat halaman ini.</h1>
        <p className={styles.description}>
          Kami sudah menandai halaman error ini agar tidak diindeks, dan kamu bisa
          mencoba memuat ulang halaman atau kembali ke beranda untuk melanjutkan eksplorasi.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={reset}>
            Coba Lagi
          </button>
          <Link href="/" className={styles.actionSecondary}>
            Kembali ke Home
          </Link>
        </div>
      </section>
    </main>
  );
}
