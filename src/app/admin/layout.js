"use client";

import './admin.module.scss';
import Link from 'next/link';
import { FiHome, FiFileText, FiPlusCircle, FiFolder, FiLogOut, FiUser } from 'react-icons/fi';
import styles from './admin.module.scss';
import { useEffect, useState, useRef } from 'react';

export default function AdminLayout({ children }) {
  const [user, setUser] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);      // reset state user
      setShowMenu(false); // tutup pop-up
      window.location.href = "/login"; // redirect ke login
    } catch (err) {
      console.error("Logout gagal", err);
    }
  };
  
  // Klik diluar pop-up untuk menutup
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={styles.layoutWrapper}>

      {/* HEADER */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <FiHome size={22} />
          <span className={styles.headerTitle}>Admin Dashboard</span>
        </div>
        <div className={styles.headerRight} ref={menuRef}>
          {user ? (
            <div style={{ position: "relative" }}>
              <button
                className={styles.logoutBtn}
                onClick={() => setShowMenu(!showMenu)}
              >
                <FiUser size={18} /> {user.name}
              </button>
              {showMenu && (
                <div className={styles.userMenu}>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">
              <button className={styles.logoutBtn}>Login</button>
            </Link>
          )}
        </div>
      </header>

      <div className={styles.container}>
        {/* SIDEBAR */}
        <aside className={styles.sidebar}>
          <nav>
            <ul>
              <li>
                <Link href="/admin/posts">
                  <FiFileText /> Posts
                </Link>
              </li>

              <li>
                <Link href="/admin/posts/create">
                  <FiPlusCircle /> Create Post
                </Link>
              </li>

              <li>
                <Link href="/admin/tags">
                  <FiFolder /> Tags
                </Link>
              </li>
              <li>
                <Link href="/admin/categories">
                  <FiFolder /> Categories
                </Link>
              </li>
              <li>
                <Link href="/admin/gallery">
                  <FiFolder /> Gallery
                </Link>
              </li>

              {user?.role === "admin" && (
                <li>
                  <Link href="/admin/users">
                    <FiFolder /> User
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </aside>

        {/* CONTENT */}
        <main className={styles.main}>
          {children}
        </main>
      </div>

      {/* FOOTER */}
      <footer className={styles.footer}>
        © {new Date().getFullYear()} Admin Dashboard — DestinAsian Media Group
      </footer>
    </div>
  );
}
