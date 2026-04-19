"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.scss";
import { FiMenu, FiX, FiSearch } from "react-icons/fi";
import BrandLogo from "@/src/components/brand/BrandLogo";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/posts", label: "Latest Stories" },
  { href: "/category", label: "Categories" },
  { href: "/tags", label: "Tags" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.topLine}>
        <div className={styles.topInner}>
          <span className={styles.kicker}>WildTrail Journal</span>
          <p>Curated travel stories, destination notes, and visual journeys.</p>
        </div>
      </div>

      <div className={styles.mainBar}>
        <div className={styles.brandBlock}>
          <Link href="/" className={styles.logo} aria-label="WildTrail Home">
            <BrandLogo width={118} height={38} priority />
          </Link>
          <div className={styles.brandCopy}>
            <strong>WildTrail</strong>
            <span>Editorial travel magazine</span>
          </div>
        </div>

        <nav className={`${styles.nav} ${mobileOpen ? styles.open : ""}`}>
          <ul>
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={isActive ? styles.activeLink : ""}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.rightSection}>
          <Link href="/posts" className={styles.ctaLink}>
            Explore Posts
          </Link>

          <button className={styles.iconBtn} aria-label="Explore stories">
            <FiSearch size={20} />
          </button>

          <button
            className={`${styles.iconBtn} ${styles.mobileToggle}`}
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
