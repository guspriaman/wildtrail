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
import type { ReactNode } from "react";
import type { AuthUser } from "@/src/types/user";

interface AdminLayoutProps {
  children: ReactNode;
}

type AuthMeResponse = {
  user: AuthUser | null;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openPostMenu, setOpenPostMenu] = useState(false);
  const menuRef = useRef<{ contains(target: EventTarget | null): boolean } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data: AuthMeResponse) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className={styles.layoutWrapper}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            className={styles.sidebarToggle}
            onClick={() => setIsSidebarOpen((open) => !open)}
            aria-label="Toggle Sidebar"
          >
            <FiMenu className={styles.toggleIcon} />
          </button>

          <FiHome />
          <span className={styles.headerTitle}>Admin Dashboard</span>
        </div>

        <div
          className={styles.headerRight}
          ref={menuRef as unknown as { current: HTMLDivElement | null }}
        >
          {user && (
            <>
              <button
                className={styles.logoutBtn}
                onClick={() => setShowMenu((open) => !open)}
              >
                <FiUser />
                {user.name}
              </button>

              {showMenu && (
                <div className={styles.userMenu}>
                  <button onClick={() => void handleLogout()}>Logout</button>
                </div>
              )}
            </>
          )}
        </div>
      </header>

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
                    onClick={(event: { preventDefault(): void; stopPropagation(): void }) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setOpenPostMenu((open) => !open);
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

      <footer className={styles.footer}>
        {`© ${new Date().getFullYear()} Admin Dashboard - DestinAsian Media Group`}
      </footer>
    </div>
  );
}
