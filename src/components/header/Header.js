"use client";

import { useState, useEffect } from "react";
import styles from "./Header.module.scss";

export default function Header() {
  const [isScroll, setIsScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScroll(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`${styles.header} ${isScroll ? styles.active : ""}`}>
      <div className={styles.container}>
        <div className={styles.logoText}>destinasianmediagroup</div>
      </div>
    </header>
  );
}
