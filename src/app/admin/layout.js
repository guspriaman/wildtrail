"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./admin.module.scss";

import {
  FiHome,
  FiFileText,
  FiPlusCircle,
  FiUser,
  FiMenu,
  FiChevronDown,
  FiMessageSquare,
  FiHeart,
  FiTag,
  FiGrid,
  FiImage,
  FiUsers,
} from "react-icons/fi";

export default function AdminLayout({ children }) {
  const [user, setUser] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openPostMenu, setOpenPostMenu] = useState(false);

  const menuRef = useRef(null);

  /* ================= AUTH ================= */
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  /* ================= CLICK OUTSIDE ================= */
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  return (
    <div className={styles.layoutWrapper}>
      {/* ================= HEADER ================= */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            className={styles.sidebarToggle}
            onClick={() => setIsSidebarOpen((p) => !p)}
            aria-label="Toggle Sidebar"
          >
            <FiMenu className={styles.toggleIcon} />
          </button>

          <FiHome />
          <span className={styles.headerTitle}>Admin Dashboard</span>
        </div>

        <div className={styles.headerRight} ref={menuRef}>
          {user && (
            <>
              <button
                className={styles.logoutBtn}
                onClick={() => setShowMenu((p) => !p)}
              >
                <FiUser />
                {user.name}
              </button>

              {showMenu && (
                <div className={styles.userMenu}>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      {/* ================= BODY ================= */}
      <div className={styles.container}>
        <aside
          className={`${styles.sidebar} ${
            !isSidebarOpen ? styles.collapsed : ""
          }`}
        >
          <nav>
            <ul>
            {[
                {
                  label: "Dashboard",
                  href: "/admin",
                  icon: FiMessageSquare,
                },
                {
                  label: "Homepages",
                  href: "/admin/homepages",
                  icon: FiMessageSquare,
                },
              ].map(({ label, href, icon: Icon }) => (
                <li key={href} className={styles.hasDropdown}>
                  <div className={styles.menuParent}>
                    <Link href={href} className={styles.menuLink}>
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </div>
                </li>
              ))}
              {/* ================= POSTS ================= */}
              <li
                className={`${styles.hasDropdown} ${
                  openPostMenu ? styles.active : ""
                }`}
                onMouseEnter={() => setOpenPostMenu(true)}
                onMouseLeave={() => setOpenPostMenu(false)}
              >
                <div className={styles.menuParent}>
                  <Link href="/admin/posts" className={styles.menuLink}>
                    <FiFileText />
                    <span>Posts</span>
                  </Link>

                  <button
                    className={styles.dropdownToggle}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setOpenPostMenu((p) => !p);
                    }}
                  >
                    <FiChevronDown className={styles.chevronIcon} />
                  </button>
                </div>

                <ul className={styles.dropdownMenu}>
                  <li>
                    <Link href="/admin/posts/create">
                      <FiPlusCircle />
                      <span>Create Post</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/likes">
                      <FiHeart />
                      <span>Like Posts</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/comments">
                      <FiMessageSquare />
                      <span>Comment Posts</span>
                    </Link>
                  </li>
                </ul>
              </li>

              {/* ================= SIMPLE MENUS ================= */}
              {[
                {
                  label: "Stories",
                  href: "/admin/stories",
                  icon: FiTag,
                },
                {
                  label: "Category Stories",
                  href: "/admin/story-categories",
                  icon: FiTag,
                },
                {
                  label: "Tags",
                  href: "/admin/tags",
                  icon: FiTag,
                },
                {
                  label: "Categories",
                  href: "/admin/categories",
                  icon: FiGrid,
                },
                {
                  label: "Gallery",
                  href: "/admin/gallery",
                  icon: FiImage,
                },
              ].map(({ label, href, icon: Icon }) => (
                <li key={href} className={styles.hasDropdown}>
                  <div className={styles.menuParent}>
                    <Link href={href} className={styles.menuLink}>
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </div>
                </li>
              ))}

              {/* ================= USERS ================= */}
              {user?.role === "admin" && (
                <li className={styles.hasDropdown}>
                  <div className={styles.menuParent}>
                    <Link href="/admin/users" className={styles.menuLink}>
                      <FiUsers />
                      <span>User</span>
                    </Link>
                  </div>
                </li>
              )}
            </ul>
          </nav>
        </aside>

        <main className={styles.main}>{children}</main>
      </div>

      {/* ================= FOOTER ================= */}
      <footer className={styles.footer}>
        © {new Date().getFullYear()} Admin Dashboard — DestinAsian Media Group
      </footer>
    </div>
  );
}
