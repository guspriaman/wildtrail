'use client';

import { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./Header.module.scss";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
      {/* Logo kiri */}
      <div className={styles.logo}>
        <Image
          src="/images/DAI_logo_white.png"
          alt="Logo"
          width={150}
          height={50}
          priority
        />
      </div>

      {/* Menu tengah */}
      <nav className={styles.nav}>
        <ul>
          <li><a href="/">Beranda</a></li>
          <li><a href="/posts">Posts</a></li>
          <li><a href="/about">Tentang</a></li>
          <li><a href="/services">Layanan</a></li>
          <li><a href="/contact">Kontak</a></li>
        </ul>
      </nav>

      {/* Search kanan */}
      <div className={styles.search}>
        <input type="text" placeholder="Search..." />
      </div>
    </header>
  );
}
