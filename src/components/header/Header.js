"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./Header.module.scss";
import { FiMenu, FiX, FiSearch } from "react-icons/fi";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={styles.header}>
      {/* LOGO */}
      <div className={styles.logo}>
        <Image
          src="/images/DAI_logo_dark.png"
          alt="Logo"
          width={150}
          height={50}
          priority
        />
      </div>

      <nav className={`${styles.nav} ${mobileOpen ? styles.open : ""}`}>
        <ul>
          <li><a href="/">Beranda</a></li>
          <li><a href="/posts">Posts</a></li>
          <li><a href="/about">Tentang</a></li>
          <li><a href="/services">Layanan</a></li>
          <li><a href="/contact">Kontak</a></li>
        </ul>
      </nav>

      <div className={styles.rightSection}>
        <button className={styles.iconBtn}>
          <FiSearch size={22} />
        </button>

        <button
          className={styles.iconBtn}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <FiX size={26} /> : <FiMenu size={26} />}
        </button>
      </div>
    </header>
  );
}
