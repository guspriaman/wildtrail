'use client';

import Image from "next/image";
import styles from "./footer.module.scss";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        {/* Logo */}
        <div className={styles.logo}>
          <Image
            src="/images/DAI_logo_white.png" // ganti dengan logo kamu
            alt="Logo"
            width={150}
            height={50}
            priority
          />
        </div>

        {/* Menu 1 */}
        <div className={styles.menu}>
          <h4>Menu Utama</h4>
          <ul>
            <li><a href="/about">Tentang Kami</a></li>
            <li><a href="/services">Layanan</a></li>
            <li><a href="/blog">Blog</a></li>
            <li><a href="/contact">Kontak</a></li>
          </ul>
        </div>

        {/* Menu 2 */}
        <div className={styles.menu}>
          <h4>Bantuan</h4>
          <ul>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/support">Support</a></li>
            <li><a href="/privacy">Kebijakan Privasi</a></li>
            <li><a href="/terms">Syarat & Ketentuan</a></li>
          </ul>
        </div>

        {/* Sosial Media */}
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

      {/* Credit */}
      <div className={styles.footerBottom}>
        <p>© {new Date().getFullYear()} Your Company. All rights reserved.</p>
      </div>
    </footer>
  );
}
