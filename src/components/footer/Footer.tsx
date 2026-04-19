"use client";

import Link from "next/link";
import styles from "./Footer.module.scss";
import BrandLogo from "@/src/components/brand/BrandLogo";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.brandColumn}>
          <div className={styles.logo}>
            <BrandLogo width={132} height={44} priority />
          </div>
          <p className={styles.brandText}>
            WildTrail adalah ruang editorial untuk travel stories, visual journeys,
            destination notes, dan inspirasi perjalanan yang dikurasi lebih tenang.
          </p>
          <Link href="/posts" className={styles.primaryLink}>
            Read Latest Stories
          </Link>
        </div>

        <div className={styles.menu}>
          <h4>Explore</h4>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/posts">Latest Stories</Link></li>
            <li><Link href="/category">Categories</Link></li>
            <li><Link href="/tags">Tags</Link></li>
          </ul>
        </div>

        <div className={styles.menu}>
          <h4>Editorial</h4>
          <ul>
            <li><Link href="/posts">Feature Articles</Link></li>
            <li><Link href="/category">Destination Desk</Link></li>
            <li><Link href="/tags">Topic Index</Link></li>
            <li><Link href="/login">Editorial Access</Link></li>
          </ul>
        </div>

        <div className={styles.noteColumn}>
          <h4>From The Desk</h4>
          <p>
            Dirancang untuk pembaca yang menyukai rasa visual, catatan perjalanan,
            dan eksplorasi yang terasa hangat sekaligus rapi.
          </p>
          <div className={styles.metaLine}>
            <span>Travel</span>
            <span>Culture</span>
            <span>Destinations</span>
          </div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <p>{`© ${currentYear} WildTrail. Curated travel editorial.`}</p>
      </div>
    </footer>
  );
}
