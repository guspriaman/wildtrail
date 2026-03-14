"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./Header.module.scss";
import { FiMenu, FiX, FiSearch } from "react-icons/fi";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/posts", label: "Posts" },
  { href: "/about", label: "Tentang" },
  { href: "/services", label: "Layanan" },
  { href: "/contact", label: "Kontak" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <Image
          src="/logo/logo.png"
          alt="Logo"
          width={150}
          height={50}
          priority
        />
      </div>

      <nav className={`${styles.nav} ${mobileOpen ? styles.open : ""}`}>
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.rightSection}>
        <button className={styles.iconBtn}>
          <FiSearch size={22} />
        </button>

        <button
          className={styles.iconBtn}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <FiX size={26} /> : <FiMenu size={26} />}
        </button>
      </div>
    </header>
  );
}
