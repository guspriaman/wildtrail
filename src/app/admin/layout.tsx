"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./AdminLayout.module.scss";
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
  const pathname = usePathname();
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

  const primaryItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: FiMessageSquare,
      matches: ["/admin"],
    },
    {
      label: "Homepages",
      href: "/admin/homepages",
      icon: FiHome,
      matches: ["/admin/homepages"],
    },
  ];

  const contentItems = [
    {
      label: "Stories",
      href: "/admin/stories",
      icon: FiTag,
      matches: ["/admin/stories"],
    },
    {
      label: "Category Stories",
      href: "/admin/story-categories",
      icon: FiTag,
      matches: ["/admin/story-categories"],
    },
    {
      label: "Tags",
      href: "/admin/tags",
      icon: FiTag,
      matches: ["/admin/tags"],
    },
    {
      label: "Categories",
      href: "/admin/categories",
      icon: FiGrid,
      matches: ["/admin/categories"],
    },
    {
      label: "Gallery",
      href: "/admin/gallery",
      icon: FiImage,
      matches: ["/admin/gallery"],
    },
  ];

  function isActivePath(matches: string[]): boolean {
    return matches.some(
      (match) => pathname === match || pathname.startsWith(`${match}/`)
    );
  }

  const isPostGroupActive = isActivePath([
    "/admin/posts",
    "/admin/posts/create",
    "/admin/likes",
    "/admin/comments",
  ]);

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

          <div className={styles.brandBlock}>
            <span className={styles.brandEyebrow}>WildTrail</span>
            <span className={styles.headerTitle}>Content Admin Panel</span>
          </div>
        </div>

        <div
          className={styles.headerRight}
          ref={menuRef as unknown as { current: HTMLDivElement | null }}
        >
          {user && (
            <>
              <button
                className={styles.userButton}
                onClick={() => setShowMenu((open) => !open)}
              >
                <FiUser />
                <span className={styles.userMeta}>
                  <span className={styles.userName}>{user.name}</span>
                  <span className={styles.userRole}>{user.role}</span>
                </span>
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
              <li className={styles.menuSectionLabel}>Overview</li>
              {primaryItems.map(({ label, href, icon: Icon, matches }) => (
                <li key={href} className={styles.hasDropdown}>
                  <div className={styles.menuParent}>
                    <Link
                      href={href}
                      className={`${styles.menuLink} ${
                        isActivePath(matches) ? styles.current : ""
                      }`}
                    >
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </div>
                </li>
              ))}

              <li
                className={`${styles.hasDropdown} ${
                  openPostMenu || isPostGroupActive ? styles.active : ""
                }`}
                onMouseEnter={() => setOpenPostMenu(true)}
                onMouseLeave={() => setOpenPostMenu(false)}
              >
                <div className={styles.menuSectionLabel}>Publishing</div>
                <div className={styles.menuParent}>
                  <Link
                    href="/admin/posts"
                    className={`${styles.menuLink} ${
                      isPostGroupActive ? styles.current : ""
                    }`}
                  >
                    <FiFileText />
                    <span>Posts</span>
                  </Link>

                  <button
                    className={styles.dropdownToggle}
                    onClick={(event: {
                      preventDefault(): void;
                      stopPropagation(): void;
                    }) => {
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
                    <Link
                      href="/admin/posts/create"
                      className={pathname === "/admin/posts/create" ? styles.currentSubLink : ""}
                    >
                      <FiPlusCircle />
                      <span>Create Post</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/likes"
                      className={isActivePath(["/admin/likes"]) ? styles.currentSubLink : ""}
                    >
                      <FiHeart />
                      <span>Like Posts</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin/comments"
                      className={isActivePath(["/admin/comments"]) ? styles.currentSubLink : ""}
                    >
                      <FiMessageSquare />
                      <span>Comment Posts</span>
                    </Link>
                  </li>
                </ul>
              </li>

              <li className={styles.menuSectionLabel}>Content Library</li>
              {contentItems.map(({ label, href, icon: Icon, matches }) => (
                <li key={href} className={styles.hasDropdown}>
                  <div className={styles.menuParent}>
                    <Link
                      href={href}
                      className={`${styles.menuLink} ${
                        isActivePath(matches) ? styles.current : ""
                      }`}
                    >
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </div>
                </li>
              ))}

              {user?.role === "admin" && (
                <li className={styles.hasDropdown}>
                  <div className={styles.menuSectionLabel}>Administration</div>
                  <div className={styles.menuParent}>
                    <Link
                      href="/admin/users"
                      className={`${styles.menuLink} ${
                        isActivePath(["/admin/users"]) ? styles.current : ""
                      }`}
                    >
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
        {`© ${new Date().getFullYear()} WildTrail Admin Panel`}
      </footer>
    </div>
  );
}
