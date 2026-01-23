"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./Header.module.scss";
import { FiMenu, FiX, FiSearch } from "react-icons/fi";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* HEADER */}
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
        {/* Logo */}
        <div className={styles.logo}>
          <Image
            src="/images/DAI_logo_white.png"
            alt="Logo"
            width={150}
            height={50}
            priority
          />
        </div>

        {/* Desktop Navigation */}
        <nav className={`${styles.nav} ${mobileOpen ? styles.open : ""}`}>
          <ul>
            <li><a href="/">Beranda</a></li>
            <li><a href="/posts">Posts</a></li>
            <li><a href="/travelguides">Travel Guides</a></li>
            <li><a href="/pages">Pages</a></li>
            <li><a href="/honorscircle">Honors Circle</a></li>
            <li><a href="/editorial">Editorial</a></li>
            <li><a href="/about">Tentang</a></li>
            <li><a href="/services">Layanan</a></li>
            <li><a href="/contact">Kontak</a></li>
          </ul>
        </nav>

        {/* Right Icons */}
        <div className={styles.rightSection}>
          {/* Search Icon */}
          <button className={styles.iconBtn} onClick={() => setSearchOpen(true)}>
            <FiSearch size={22} />
          </button>

          {/* Hamburger Menu */}
          <button
            className={styles.iconBtn}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FiX size={26} /> : <FiMenu size={26} />}
          </button>
        </div>
      </header>

      {/* SEARCH MODAL */}
      {searchOpen && (
        <div className={styles.modalOverlay} onClick={() => setSearchOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3>Cari Sesuatu?</h3>
            <input type="text" placeholder="Search..." autoFocus />
            <button className={styles.closeBtn} onClick={() => setSearchOpen(false)}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
