"use client";

import { useState } from "react";
import styles from "./Footer.module.scss";
import BrandLogo from "@/src/components/brand/BrandLogo";

export default function Footer() {
  const [currentYear] = useState(() => new Date().getFullYear());

  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.logo}>
          <BrandLogo width={132} height={44} priority />
        </div>

        <div className={styles.menu}>
          <h4>Menu Utama</h4>
          <ul>
            <li><a href="/about">Tentang Kami</a></li>
            <li><a href="/services">Layanan</a></li>
            <li><a href="/blog">Blog</a></li>
            <li><a href="/contact">Kontak</a></li>
          </ul>
        </div>

        <div className={styles.menu}>
          <h4>Bantuan</h4>
          <ul>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/support">Support</a></li>
            <li><a href="/privacy">Kebijakan Privasi</a></li>
            <li><a href="/terms">Syarat & Ketentuan</a></li>
          </ul>
        </div>

        <div className={styles.social}>
          <h4>Ikuti Kami</h4>
          <div className={styles.icons}>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">FB</a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">TW</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">IG</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LN</a>
          </div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <p>{`© ${currentYear} WildTrail. All rights reserved.`}</p>
      </div>
    </footer>
  );
}
