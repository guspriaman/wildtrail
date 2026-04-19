"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./AdminLayout.module.scss";
import {
  FiChevronDown,
  FiFileText,
  FiGrid,
  FiHome,
  FiImage,
  FiMenu,
  FiMessageSquare,
  FiPlusCircle,
  FiStar,
  FiTag,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import type { ReactNode } from "react";
import type { AuthUser } from "@/src/types/user";
import type {
  CommentRecord,
  HomepageRecord,
  PostWithTagSummary,
  StoryRecord,
} from "@/src/types/content";

interface AdminLayoutProps {
  children: ReactNode;
}

type AuthMeResponse = {
  user: AuthUser | null;
};

type SidebarCounts = {
  postDrafts: number;
  postScheduled: number;
  storyDrafts: number;
  homepageDrafts: number;
  pendingComments: number;
};

type MenuItem = {
  label: string;
  href: string;
  icon: typeof FiGrid;
  matches: string[];
  badge?: number;
};

type MenuGroup = {
  id: "posts" | "stories";
  label: string;
  icon: typeof FiGrid;
  matches: string[];
  badge?: number;
  children: MenuItem[];
};

type BreadcrumbItem = {
  label: string;
  href: string;
};

type CommandItem = {
  label: string;
  href: string;
  keywords: string;
  badge?: number;
};

type StoredQuickLink = {
  label: string;
  href: string;
};

type SuggestedDraft = {
  label: string;
  href: string;
  meta: string;
};

type SearchHistoryItem = {
  label: string;
  href: string;
  query: string;
};

type QuickCreateTarget = "post" | "story" | "homepage";
type GlobalShortcut = {
  key: string;
  label: string;
  href: string;
};

const INITIAL_COUNTS: SidebarCounts = {
  postDrafts: 0,
  postScheduled: 0,
  storyDrafts: 0,
  homepageDrafts: 0,
  pendingComments: 0,
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [counts, setCounts] = useState<SidebarCounts>(INITIAL_COUNTS);
  const [isHeaderCompact, setIsHeaderCompact] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [activeCommandIndex, setActiveCommandIndex] = useState(0);
  const [recentPages, setRecentPages] = useState<StoredQuickLink[]>([]);
  const [pinnedPages, setPinnedPages] = useState<StoredQuickLink[]>([]);
  const [suggestedDrafts, setSuggestedDrafts] = useState<SuggestedDraft[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    posts: false,
    stories: false,
  });
  const menuRef = useRef<{ contains(target: EventTarget | null): boolean } | null>(
    null
  );
  const alertsRef = useRef<{ contains(target: EventTarget | null): boolean } | null>(
    null
  );
  const commandItemsRef = useRef<StoredQuickLink[]>([]);
  const commandSelectRef = useRef<(href: string) => void>(() => undefined);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data: AuthMeResponse) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    async function loadSidebarCounts() {
      try {
        const [postRes, commentRes, storyRes, homepageRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/comments"),
          fetch("/api/stories"),
          fetch("/api/homepages"),
        ]);

        const [posts, comments, stories, homepages]: [
          PostWithTagSummary[],
          CommentRecord[],
          StoryRecord[],
          HomepageRecord[],
        ] = await Promise.all([
          postRes.json(),
          commentRes.json(),
          storyRes.json(),
          homepageRes.json(),
        ]);

        setCounts({
          postDrafts: Array.isArray(posts)
            ? posts.filter((post) => post.status === "draft").length
            : 0,
          postScheduled: Array.isArray(posts)
            ? posts.filter((post) => post.status === "scheduled").length
            : 0,
          storyDrafts: Array.isArray(stories)
            ? stories.filter((story) => story.status === "draft").length
            : 0,
          homepageDrafts: Array.isArray(homepages)
            ? homepages.filter((homepage) => homepage.status === "draft").length
            : 0,
          pendingComments: Array.isArray(comments)
            ? comments.filter((comment) => comment.status === "pending").length
            : 0,
        });

        const drafts: SuggestedDraft[] = [
          ...(Array.isArray(posts)
            ? posts
                .filter((post) => post.status === "draft")
                .map((post) => ({
                  label: post.title,
                  href: `/admin/posts/edit/${post.id}`,
                  meta: "Post draft",
                  updatedAt: new Date(post.updated_at || post.created_at || 0).getTime(),
                }))
            : []),
          ...(Array.isArray(stories)
            ? stories
                .filter((story) => story.status === "draft")
                .map((story) => ({
                  label: story.title,
                  href: `/admin/stories/edit/${story.id}`,
                  meta: "Story draft",
                  updatedAt: new Date(story.updated_at || story.created_at || 0).getTime(),
                }))
            : []),
          ...(Array.isArray(homepages)
            ? homepages
                .filter((homepage) => homepage.status === "draft")
                .map((homepage) => ({
                  label: homepage.title,
                  href: `/admin/homepages/edit/${homepage.id}`,
                  meta: "Homepage draft",
                  updatedAt: new Date(
                    homepage.updated_at || homepage.created_at || 0
                  ).getTime(),
                }))
            : []),
        ]
          .sort((left, right) => right.updatedAt - left.updatedAt)
          .slice(0, 6)
          .map(({ label, href, meta }) => ({ label, href, meta }));

        setSuggestedDrafts(drafts);
      } catch (error) {
        console.error("Sidebar count error:", error);
      }
    }

    void loadSidebarCounts();

    function handleFocus() {
      void loadSidebarCounts();
    }

    window.addEventListener("focus", handleFocus);
    const intervalId = window.setInterval(() => {
      void loadSidebarCounts();
    }, 60000);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }

      if (alertsRef.current && !alertsRef.current.contains(event.target)) {
        setShowAlerts(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      const isShortcut =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";

      if (isShortcut) {
        event.preventDefault();
        setShowCommandPalette((current) => !current);
      }

      if (event.key === "Escape") {
        setShowCommandPalette(false);
        setShowQuickCreate(false);
        setShowAlerts(false);
      }

      if (isTypingTarget) {
        return;
      }

      const key = event.key.toLowerCase();

      if (event.shiftKey && key === "p") {
        event.preventDefault();
        window.location.href = "/admin/posts/create";
      }

      if (event.shiftKey && key === "s") {
        event.preventDefault();
        window.location.href = "/admin/stories/create";
      }

      if (event.shiftKey && key === "h") {
        event.preventDefault();
        window.location.href = "/admin/homepages/create";
      }

      if (event.altKey && key === "d") {
        event.preventDefault();
        window.location.href = "/admin";
      }

      if (event.altKey && key === "p") {
        event.preventDefault();
        window.location.href = "/admin/posts";
      }

      if (event.altKey && key === "c") {
        event.preventDefault();
        window.location.href = "/admin/comments";
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    function handleScroll() {
      setIsHeaderCompact(window.scrollY > 24);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    try {
      const storedRecent = window.localStorage.getItem("wildtrail-admin-recent");
      const storedPinned = window.localStorage.getItem("wildtrail-admin-pinned");
      const storedSearches = window.localStorage.getItem("wildtrail-admin-searches");

      if (storedRecent) {
        setRecentPages(JSON.parse(storedRecent) as StoredQuickLink[]);
      }

      if (storedPinned) {
        setPinnedPages(JSON.parse(storedPinned) as StoredQuickLink[]);
      }

      if (storedSearches) {
        setSearchHistory(JSON.parse(storedSearches) as SearchHistoryItem[]);
      }
    } catch (error) {
      console.error("Quick links load error:", error);
    }
  }, []);

  function isActivePath(matches: string[]): boolean {
    return matches.some(
      (match) => pathname === match || pathname.startsWith(`${match}/`)
    );
  }

  useEffect(() => {
    setOpenGroups({
      posts: isActivePath([
        "/admin/posts",
        "/admin/posts/create",
        "/admin/categories",
        "/admin/tags",
      ]),
      stories: isActivePath(["/admin/stories", "/admin/story-categories"]),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  function toggleGroup(id: MenuGroup["id"]) {
    setOpenGroups((current) => ({
      ...current,
      [id]: !current[id],
    }));
  }

  const workspaceItems: MenuItem[] = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: FiGrid,
      matches: ["/admin"],
    },
    {
      label: "Homepages",
      href: "/admin/homepages",
      icon: FiHome,
      matches: ["/admin/homepages"],
      badge: counts.homepageDrafts || undefined,
    },
  ];

  const contentGroups: MenuGroup[] = [
    {
      id: "posts",
      label: "Posts",
      icon: FiFileText,
      matches: ["/admin/posts", "/admin/categories", "/admin/tags", "/admin/pinned-posts"],
      badge: counts.postDrafts || counts.postScheduled || undefined,
      children: [
        {
          label: "All Posts",
          href: "/admin/posts",
          icon: FiFileText,
          matches: ["/admin/posts"],
        },
        {
          label: "Add New",
          href: "/admin/posts/create",
          icon: FiPlusCircle,
          matches: ["/admin/posts/create"],
        },
        {
          label: "Pinned Posts",
          href: "/admin/pinned-posts",
          icon: FiStar,
          matches: ["/admin/pinned-posts"],
        },
        {
          label: "Categories",
          href: "/admin/categories",
          icon: FiGrid,
          matches: ["/admin/categories"],
        },
        {
          label: "Tags",
          href: "/admin/tags",
          icon: FiTag,
          matches: ["/admin/tags"],
        },
      ],
    },
    {
      id: "stories",
      label: "Stories",
      icon: FiTag,
      matches: ["/admin/stories", "/admin/story-categories"],
      badge: counts.storyDrafts || undefined,
      children: [
        {
          label: "All Stories",
          href: "/admin/stories",
          icon: FiTag,
          matches: ["/admin/stories"],
        },
        {
          label: "Add New",
          href: "/admin/stories/create",
          icon: FiPlusCircle,
          matches: ["/admin/stories/create"],
        },
        {
          label: "Story Categories",
          href: "/admin/story-categories",
          icon: FiGrid,
          matches: ["/admin/story-categories"],
        },
      ],
    },
  ];

  const utilityItems: MenuItem[] = [
    {
      label: "Media Library",
      href: "/admin/gallery",
      icon: FiImage,
      matches: ["/admin/gallery"],
    },
    {
      label: "Comments",
      href: "/admin/comments",
      icon: FiMessageSquare,
      matches: ["/admin/comments"],
      badge: counts.pendingComments || undefined,
    },
  ];

  const adminItems: MenuItem[] =
    user?.role === "admin"
      ? [
          {
            label: "Users",
            href: "/admin/users",
            icon: FiUsers,
            matches: ["/admin/users"],
          },
        ]
      : [];

  const currentContext = useMemo(() => {
    if (pathname.startsWith("/admin/posts")) {
      return {
        title: "Posts Workspace",
        description: "Kelola artikel, status publish, kategori, dan tag.",
      };
    }

    if (pathname.startsWith("/admin/pinned-posts")) {
      return {
        title: "Pinned Posts Workspace",
        description: "Atur slot image dan video unggulan untuk homepage.",
      };
    }

    if (pathname.startsWith("/admin/stories")) {
      return {
        title: "Stories Workspace",
        description: "Atur stories, embed, media, dan alur publish.",
      };
    }

    if (pathname.startsWith("/admin/comments")) {
      return {
        title: "Moderation Queue",
        description: "Prioritaskan komentar yang butuh review dan tindak lanjut.",
      };
    }

    if (pathname.startsWith("/admin/gallery")) {
      return {
        title: "Media Library",
        description: "Kelola asset visual untuk seluruh konten dan homepage.",
      };
    }

    if (pathname.startsWith("/admin/users")) {
      return {
        title: "Administration",
        description: "Kontrol akses user dan struktur tim editorial.",
      };
    }

    return {
      title: "WildTrail CMS",
      description: "Editorial workspace untuk konten, media, dan moderasi.",
    };
  }, [pathname]);

  const quickActions: MenuItem[] = [
    {
      label: "New Post",
      href: "/admin/posts/create",
      icon: FiPlusCircle,
      matches: ["/admin/posts/create"],
    },
    {
      label: "New Story",
      href: "/admin/stories/create",
      icon: FiTag,
      matches: ["/admin/stories/create"],
    },
    {
      label: "Review Comments",
      href: "/admin/comments",
      icon: FiMessageSquare,
      matches: ["/admin/comments"],
      badge: counts.pendingComments || undefined,
    },
  ];

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    const staticMap: Record<string, BreadcrumbItem[]> = {
      "/admin": [{ label: "Dashboard", href: "/admin" }],
      "/admin/homepages": [
        { label: "Homepages", href: "/admin/homepages" },
      ],
      "/admin/homepages/create": [
        { label: "Homepages", href: "/admin/homepages" },
        { label: "Add New", href: "/admin/homepages/create" },
      ],
      "/admin/gallery": [{ label: "Media Library", href: "/admin/gallery" }],
      "/admin/comments": [{ label: "Comments", href: "/admin/comments" }],
      "/admin/categories": [{ label: "Categories", href: "/admin/categories" }],
      "/admin/tags": [{ label: "Tags", href: "/admin/tags" }],
      "/admin/story-categories": [
        { label: "Story Categories", href: "/admin/story-categories" },
      ],
      "/admin/users": [{ label: "Users", href: "/admin/users" }],
      "/admin/users/create": [
        { label: "Users", href: "/admin/users" },
        { label: "Add New", href: "/admin/users/create" },
      ],
      "/admin/posts": [{ label: "Posts", href: "/admin/posts" }],
      "/admin/posts/create": [
        { label: "Posts", href: "/admin/posts" },
        { label: "Add New", href: "/admin/posts/create" },
      ],
      "/admin/pinned-posts": [
        { label: "Posts", href: "/admin/posts" },
        { label: "Pinned Posts", href: "/admin/pinned-posts" },
      ],
      "/admin/stories": [{ label: "Stories", href: "/admin/stories" }],
      "/admin/stories/create": [
        { label: "Stories", href: "/admin/stories" },
        { label: "Add New", href: "/admin/stories/create" },
      ],
    };

    if (staticMap[pathname]) {
      return staticMap[pathname];
    }

    if (pathname.startsWith("/admin/posts/edit/")) {
      return [
        { label: "Posts", href: "/admin/posts" },
        { label: "Edit Post", href: pathname },
      ];
    }

    if (pathname.startsWith("/admin/stories/edit/")) {
      return [
        { label: "Stories", href: "/admin/stories" },
        { label: "Edit Story", href: pathname },
      ];
    }

    if (pathname.startsWith("/admin/homepages/edit/")) {
      return [
        { label: "Homepages", href: "/admin/homepages" },
        { label: "Edit Homepage", href: pathname },
      ];
    }

    return [{ label: "Dashboard", href: "/admin" }];
  }, [pathname]);

  const currentPageLabel = useMemo(() => {
    if (breadcrumbs.length) {
      return breadcrumbs[breadcrumbs.length - 1]?.label || currentContext.title;
    }

    return currentContext.title;
  }, [breadcrumbs, currentContext.title]);

  const commandItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      { label: "Dashboard", href: "/admin", keywords: "dashboard overview home" },
      {
        label: "All Posts",
        href: "/admin/posts",
        keywords: "posts all content articles",
        badge: counts.postDrafts || undefined,
      },
      {
        label: "Create Post",
        href: "/admin/posts/create",
        keywords: "new create post article write editor",
      },
      {
        label: "Pinned Posts",
        href: "/admin/pinned-posts",
        keywords: "pinned posts featured showcase homepage video image",
      },
      {
        label: "Categories",
        href: "/admin/categories",
        keywords: "post categories taxonomy",
      },
      {
        label: "Tags",
        href: "/admin/tags",
        keywords: "post tags taxonomy",
      },
      {
        label: "All Stories",
        href: "/admin/stories",
        keywords: "stories reels updates all",
        badge: counts.storyDrafts || undefined,
      },
      {
        label: "Create Story",
        href: "/admin/stories/create",
        keywords: "new create story",
      },
      {
        label: "Story Categories",
        href: "/admin/story-categories",
        keywords: "story categories taxonomy",
      },
      {
        label: "Homepages",
        href: "/admin/homepages",
        keywords: "homepage hero frontpage",
        badge: counts.homepageDrafts || undefined,
      },
      {
        label: "Media Library",
        href: "/admin/gallery",
        keywords: "gallery media library images",
      },
      {
        label: "Comments",
        href: "/admin/comments",
        keywords: "comments moderation review",
        badge: counts.pendingComments || undefined,
      },
    ];

    if (user?.role === "admin") {
      items.push({
        label: "Users",
        href: "/admin/users",
        keywords: "users team administration",
      });
    }

    return items;
  }, [counts.homepageDrafts, counts.pendingComments, counts.postDrafts, counts.storyDrafts, user?.role]);

  const globalShortcuts = useMemo<GlobalShortcut[]>(() => {
    const items: GlobalShortcut[] = [
      { key: "Ctrl K", label: "Open command palette", href: "/admin" },
      { key: "Shift P", label: "Create post", href: "/admin/posts/create" },
      { key: "Shift S", label: "Create story", href: "/admin/stories/create" },
      { key: "Shift H", label: "Create homepage", href: "/admin/homepages/create" },
      { key: "Alt D", label: "Go to dashboard", href: "/admin" },
      { key: "Alt P", label: "Go to posts", href: "/admin/posts" },
      { key: "Alt C", label: "Go to comments", href: "/admin/comments" },
    ];

    return items;
  }, []);

  const filteredCommandItems = useMemo(() => {
    const query = commandQuery.trim().toLowerCase();

    if (!query) {
      return commandItems;
    }

    return commandItems.filter((item) => {
      const haystack = `${item.label} ${item.keywords}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [commandItems, commandQuery]);

  const filteredSearchHistory = useMemo(() => {
    const query = commandQuery.trim().toLowerCase();

    if (!query) {
      return searchHistory;
    }

    return searchHistory.filter((item) =>
      `${item.label} ${item.query} ${item.href}`.toLowerCase().includes(query)
    );
  }, [commandQuery, searchHistory]);

  const filteredPinnedPages = useMemo(() => {
    const query = commandQuery.trim().toLowerCase();

    if (!query) {
      return pinnedPages;
    }

    return pinnedPages.filter((item) =>
      `${item.label} ${item.href}`.toLowerCase().includes(query)
    );
  }, [commandQuery, pinnedPages]);

  const filteredRecentPages = useMemo(() => {
    const query = commandQuery.trim().toLowerCase();

    if (!query) {
      return recentPages;
    }

    return recentPages.filter((item) =>
      `${item.label} ${item.href}`.toLowerCase().includes(query)
    );
  }, [commandQuery, recentPages]);

  const priorityTasks = useMemo(() => {
    return [
      {
        label: "Pending comments",
        value: counts.pendingComments,
        href: "/admin/comments",
      },
      {
        label: "Draft posts",
        value: counts.postDrafts,
        href: "/admin/posts",
      },
      {
        label: "Scheduled posts",
        value: counts.postScheduled,
        href: "/admin/posts",
      },
    ].filter((item) => item.value > 0);
  }, [counts.pendingComments, counts.postDrafts, counts.postScheduled]);

  const editorialAlerts = useMemo(() => {
    return [
      {
        label: "Pending comments",
        detail: `${counts.pendingComments} komentar butuh review`,
        href: "/admin/comments",
        value: counts.pendingComments,
      },
      {
        label: "Draft posts",
        detail: `${counts.postDrafts} artikel belum selesai`,
        href: "/admin/posts",
        value: counts.postDrafts,
      },
      {
        label: "Scheduled posts",
        detail: `${counts.postScheduled} artikel siap tayang`,
        href: "/admin/posts",
        value: counts.postScheduled,
      },
      {
        label: "Draft stories",
        detail: `${counts.storyDrafts} story perlu dituntaskan`,
        href: "/admin/stories",
        value: counts.storyDrafts,
      },
    ].filter((item) => item.value > 0);
  }, [counts.pendingComments, counts.postDrafts, counts.postScheduled, counts.storyDrafts]);

  useEffect(() => {
    const currentPage = {
      label: currentPageLabel,
      href: pathname,
    };

    setRecentPages((current) => {
      const next = [currentPage, ...current.filter((item) => item.href !== pathname)].slice(
        0,
        6
      );
      window.localStorage.setItem("wildtrail-admin-recent", JSON.stringify(next));
      return next;
    });
  }, [currentPageLabel, pathname]);

  const paletteSections = useMemo(() => {
    const sections: Array<{ title: string; items: StoredQuickLink[] }> = [];

    if (!commandQuery && pinnedPages.length) {
      sections.push({ title: "Pinned", items: pinnedPages });
    }

    if (!commandQuery && recentPages.length) {
      sections.push({ title: "Recent", items: recentPages });
    }

    if (!commandQuery && suggestedDrafts.length) {
      sections.push({
        title: "Suggested Drafts",
        items: suggestedDrafts.map((item) => ({ label: item.label, href: item.href })),
      });
    }

    if (!commandQuery && searchHistory.length) {
      sections.push({
        title: "Recent Searches",
        items: searchHistory.map((item) => ({ label: item.label, href: item.href })),
      });
    }

    sections.push({
      title: "All Shortcuts",
      items: filteredCommandItems.map((item) => ({ label: item.label, href: item.href })),
    });

    return sections;
  }, [
    commandQuery,
    filteredCommandItems,
    pinnedPages,
    recentPages,
    searchHistory,
    suggestedDrafts,
  ]);

  const flattenedPaletteItems = useMemo(
    () => paletteSections.flatMap((section) => section.items),
    [paletteSections]
  );

  useEffect(() => {
    commandItemsRef.current = flattenedPaletteItems;
  }, [flattenedPaletteItems]);

  useEffect(() => {
    setActiveCommandIndex(0);
  }, [commandQuery, showCommandPalette]);

  useEffect(() => {
    if (!showCommandPalette) {
      return;
    }

    const handler = (event: KeyboardEvent) => {
      const items = commandItemsRef.current;

      if (!items.length) {
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveCommandIndex((current) =>
          current + 1 >= items.length ? 0 : current + 1
        );
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveCommandIndex((current) =>
          current - 1 < 0 ? items.length - 1 : current - 1
        );
      }

      if (event.key === "Enter") {
        const item = items[activeCommandIndex];
        if (item) {
          event.preventDefault();
          commandSelectRef.current(item.href);
        }
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [activeCommandIndex, showCommandPalette]);

  function handleCommandSelect(href: string) {
    const selected =
      commandItems.find((item) => item.href === href) ||
      recentPages.find((item) => item.href === href) ||
      pinnedPages.find((item) => item.href === href) ||
      suggestedDrafts.find((item) => item.href === href);

    if (selected) {
      setSearchHistory((current) => {
        const next = [
          {
            label: selected.label,
            href,
            query: commandQuery.trim(),
          },
          ...current.filter((item) => item.href !== href),
        ].slice(0, 8);

        window.localStorage.setItem(
          "wildtrail-admin-searches",
          JSON.stringify(next)
        );
        return next;
      });
    }

    setShowCommandPalette(false);
    setCommandQuery("");
    window.location.href = href;
  }
  commandSelectRef.current = handleCommandSelect;

  function togglePinnedPage(item: StoredQuickLink) {
    setPinnedPages((current) => {
      const exists = current.some((entry) => entry.href === item.href);
      const next = exists
        ? current.filter((entry) => entry.href !== item.href)
        : [item, ...current].slice(0, 6);

      window.localStorage.setItem("wildtrail-admin-pinned", JSON.stringify(next));
      return next;
    });
  }

  function handleQuickCreate(target: QuickCreateTarget) {
    setShowQuickCreate(false);

    if (target === "post") {
      window.location.href = "/admin/posts/create";
      return;
    }

    if (target === "story") {
      window.location.href = "/admin/stories/create";
      return;
    }

    window.location.href = "/admin/homepages/create";
  }

  return (
    <div
      className={`${styles.layoutWrapper} ${
        isHeaderCompact ? styles.compactHeader : ""
      }`}
    >
      <header
        className={`${styles.header} ${
          isHeaderCompact ? styles.headerCompact : ""
        }`}
      >
        <div className={styles.headerMain}>
          <div className={styles.headerLeft}>
            <button
              className={styles.sidebarToggle}
              onClick={() => setIsSidebarOpen((open) => !open)}
              aria-label="Toggle Sidebar"
            >
              <FiMenu className={styles.toggleIcon} />
            </button>

            <div className={styles.brandBlock}>
              <span className={styles.brandEyebrow}>WildTrail CMS</span>
              <span className={styles.headerTitle}>{currentContext.title}</span>
              <span className={styles.headerDescription}>
                {currentContext.description}
              </span>
            </div>
          </div>

          <div className={styles.headerCenter}>
            <button
              type="button"
              className={styles.commandTrigger}
              onClick={() => setShowCommandPalette(true)}
              aria-label="Open command palette"
            >
              <FiGrid />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>

            <div className={styles.quickCreateWrap}>
              <button
                type="button"
                className={styles.quickCreateButton}
                onClick={() => setShowQuickCreate((current) => !current)}
              >
                <FiPlusCircle />
                <span>Quick Create</span>
              </button>

              {showQuickCreate ? (
                <div className={styles.quickCreatePanel}>
                  <button type="button" onClick={() => handleQuickCreate("post")}>
                    <FiFileText />
                    <span>New Post</span>
                  </button>
                  <button type="button" onClick={() => handleQuickCreate("story")}>
                    <FiTag />
                    <span>New Story</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickCreate("homepage")}
                  >
                    <FiHome />
                    <span>New Homepage</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div className={styles.headerRight}>
            <div
              className={styles.alertsWrap}
              ref={alertsRef as unknown as { current: HTMLDivElement | null }}
            >
              <button
                type="button"
                className={styles.alertsButton}
                onClick={() => setShowAlerts((current) => !current)}
                aria-label="Open alerts"
                title="Alerts"
              >
                <FiMessageSquare />
                <span>Alerts</span>
                {editorialAlerts.length ? (
                  <span className={styles.alertsBadge}>{editorialAlerts.length}</span>
                ) : null}
              </button>

              {showAlerts ? (
                <div className={styles.alertsPanel}>
                  <div className={styles.alertsPanelHeader}>
                    <strong>Editorial Alerts</strong>
                    <span>{editorialAlerts.length || 0} active</span>
                  </div>

                  <div className={styles.alertsList}>
                    {editorialAlerts.length ? (
                      editorialAlerts.map((alert) => (
                        <button
                          key={alert.label}
                          type="button"
                          className={styles.alertItem}
                          onClick={() => {
                            setShowAlerts(false);
                            window.location.href = alert.href;
                          }}
                        >
                          <strong>{alert.label}</strong>
                          <span>{alert.detail}</span>
                        </button>
                      ))
                    ) : (
                      <div className={styles.alertsEmpty}>Tidak ada alert mendesak.</div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div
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
          </div>
        </div>

        <div className={styles.headerSub}>
          <div className={styles.contextMeta}>
            <span className={styles.contextPill}>{currentPageLabel}</span>
            <div className={styles.breadcrumbs} aria-label="Breadcrumb">
              <Link href="/admin">Admin</Link>
              {breadcrumbs.map((item) => (
                <span key={item.href} className={styles.breadcrumbItem}>
                  <span className={styles.breadcrumbDivider}>/</span>
                  <Link href={item.href}>{item.label}</Link>
                </span>
              ))}
            </div>
          </div>

          <div className={styles.headerActionsRow}>
            {quickActions.map(({ href, icon: Icon, label, badge }) => (
              <Link key={href} href={href} className={styles.quickAction} title={label}>
                <Icon />
                <span>{label}</span>
                {badge ? <span className={styles.quickActionBadge}>{badge}</span> : null}
              </Link>
            ))}

            <div className={styles.headerTasks}>
              {priorityTasks.length ? (
                priorityTasks.map((task) => (
                  <Link key={task.label} href={task.href} className={styles.priorityTask}>
                    <strong>{task.value}</strong>
                    <span>{task.label}</span>
                  </Link>
                ))
              ) : (
                <div className={styles.priorityTaskNeutral}>
                  <strong>0</strong>
                  <span>No urgent tasks</span>
                </div>
              )}
            </div>
          </div>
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
              <li className={styles.menuSectionLabel}>Workspace</li>
              {workspaceItems.map(({ label, href, icon: Icon, matches, badge }) => (
                <li key={href} className={styles.menuItem}>
                  <Link
                    href={href}
                    className={`${styles.menuLink} ${
                      isActivePath(matches) ? styles.current : ""
                    }`}
                  >
                    <Icon />
                    <span>{label}</span>
                    {badge ? <span className={styles.menuBadge}>{badge}</span> : null}
                  </Link>
                </li>
              ))}

              <li className={styles.menuSectionLabel}>Content</li>
              {contentGroups.map((group) => (
                <li
                  key={group.id}
                  className={`${styles.groupItem} ${
                    openGroups[group.id] ? styles.active : ""
                  } ${isActivePath(group.matches) ? styles.groupCurrent : ""}`}
                >
                  <div className={styles.groupHeader}>
                    <Link
                      href={group.children[0]?.href || "#"}
                      className={`${styles.menuLink} ${
                        isActivePath(group.matches) ? styles.current : ""
                      }`}
                    >
                      <group.icon />
                      <span>{group.label}</span>
                      {group.badge ? (
                        <span className={styles.menuBadge}>{group.badge}</span>
                      ) : null}
                    </Link>

                    <button
                      type="button"
                      className={styles.dropdownToggle}
                      onClick={() => toggleGroup(group.id)}
                      aria-label={`Toggle ${group.label}`}
                    >
                      <FiChevronDown className={styles.chevronIcon} />
                    </button>
                  </div>

                  <ul className={styles.dropdownMenu}>
                    {group.children.map(
                      ({ href, icon: ChildIcon, label, matches, badge }) => (
                        <li key={href}>
                          <Link
                            href={href}
                            className={
                              isActivePath(matches) ? styles.currentSubLink : ""
                            }
                          >
                            <ChildIcon />
                            <span>{label}</span>
                            {badge ? (
                              <span className={styles.submenuBadge}>{badge}</span>
                            ) : null}
                          </Link>
                        </li>
                      )
                    )}
                  </ul>
                </li>
              ))}

              <li className={styles.menuSectionLabel}>Operations</li>
              {utilityItems.map(({ label, href, icon: Icon, matches, badge }) => (
                <li key={href} className={styles.menuItem}>
                  <Link
                    href={href}
                    className={`${styles.menuLink} ${
                      isActivePath(matches) ? styles.current : ""
                    }`}
                  >
                    <Icon />
                    <span>{label}</span>
                    {badge ? <span className={styles.menuBadge}>{badge}</span> : null}
                  </Link>
                </li>
              ))}

              {adminItems.length ? (
                <>
                  <li className={styles.menuSectionLabel}>Administration</li>
                  {adminItems.map(({ label, href, icon: Icon, matches }) => (
                    <li key={href} className={styles.menuItem}>
                      <Link
                        href={href}
                        className={`${styles.menuLink} ${
                          isActivePath(matches) ? styles.current : ""
                        }`}
                      >
                        <Icon />
                        <span>{label}</span>
                      </Link>
                    </li>
                  ))}
                </>
              ) : null}
            </ul>
          </nav>

          <div className={styles.sidebarSummary}>
            <div className={styles.summaryItem}>
              <FiFileText />
              <div>
                <strong>{counts.postScheduled}</strong>
                <span>scheduled posts</span>
              </div>
            </div>
            <div className={styles.summaryItem}>
              <FiMessageSquare />
              <div>
                <strong>{counts.pendingComments}</strong>
                <span>pending comments</span>
              </div>
            </div>
          </div>
        </aside>

        <main className={styles.main}>{children}</main>
      </div>

      <footer className={styles.footer}>
        {`© ${new Date().getFullYear()} WildTrail Admin Panel`}
      </footer>

      {showCommandPalette ? (
        <div
          className={styles.commandPaletteOverlay}
          onClick={() => setShowCommandPalette(false)}
        >
          <div
            className={styles.commandPalette}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.commandPaletteHeader}>
              <FiGrid />
              <input
                type="text"
                value={commandQuery}
                onChange={(event) => setCommandQuery(event.target.value)}
                placeholder="Cari halaman admin, konten, atau aksi cepat..."
                autoFocus
              />
            </div>

            <div className={styles.commandPaletteList}>
              {!commandQuery && filteredPinnedPages.length ? null : null}
              {!commandQuery && filteredRecentPages.length ? null : null}
              {!commandQuery && filteredSearchHistory.length ? null : null}
              {flattenedPaletteItems.length ? (
                <>
                  {(!commandQuery && filteredPinnedPages.length) ? (
                    <div className={styles.commandSection}>
                      <span className={styles.commandSectionTitle}>Pinned</span>
                      {filteredPinnedPages.map((item) => {
                        const index = flattenedPaletteItems.findIndex(
                          (entry) => entry.href === item.href && entry.label === item.label
                        );
                        return (
                          <button
                            key={`pinned-${item.href}`}
                            type="button"
                            className={`${styles.commandItem} ${
                              index === activeCommandIndex ? styles.commandItemActive : ""
                            }`}
                            onClick={() => handleCommandSelect(item.href)}
                          >
                            <span>{item.label}</span>
                            <div className={styles.commandMeta}>
                              <button
                                type="button"
                                className={styles.commandPin}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  togglePinnedPage(item);
                                }}
                              >
                                Unpin
                              </button>
                              <small>{item.href}</small>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  {(!commandQuery && filteredRecentPages.length) ? (
                    <div className={styles.commandSection}>
                      <span className={styles.commandSectionTitle}>Recent</span>
                      {filteredRecentPages.map((item) => {
                        const index = flattenedPaletteItems.findIndex(
                          (entry) => entry.href === item.href && entry.label === item.label
                        );
                        return (
                          <button
                            key={`recent-${item.href}`}
                            type="button"
                            className={`${styles.commandItem} ${
                              index === activeCommandIndex ? styles.commandItemActive : ""
                            }`}
                            onClick={() => handleCommandSelect(item.href)}
                          >
                            <span>{item.label}</span>
                            <div className={styles.commandMeta}>
                              <button
                                type="button"
                                className={styles.commandPin}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  togglePinnedPage(item);
                                }}
                              >
                                {pinnedPages.some((entry) => entry.href === item.href)
                                  ? "Pinned"
                                  : "Pin"}
                              </button>
                              <small>{item.href}</small>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  {(!commandQuery && filteredSearchHistory.length) ? (
                    <div className={styles.commandSection}>
                      <span className={styles.commandSectionTitle}>Recent Searches</span>
                      {filteredSearchHistory.map((item) => {
                        const index = flattenedPaletteItems.findIndex(
                          (entry) => entry.href === item.href && entry.label === item.label
                        );
                        return (
                          <button
                            key={`search-${item.href}-${item.query}`}
                            type="button"
                            className={`${styles.commandItem} ${
                              index === activeCommandIndex ? styles.commandItemActive : ""
                            }`}
                            onClick={() => handleCommandSelect(item.href)}
                          >
                            <span>{item.label}</span>
                            <div className={styles.commandMeta}>
                              <span className={styles.commandMetaLabel}>
                                {item.query || "Quick open"}
                              </span>
                              <small>{item.href}</small>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  {!commandQuery && suggestedDrafts.length ? (
                    <div className={styles.commandSection}>
                      <span className={styles.commandSectionTitle}>Suggested Drafts</span>
                      {suggestedDrafts.map((item) => {
                        const index = flattenedPaletteItems.findIndex(
                          (entry) => entry.href === item.href && entry.label === item.label
                        );
                        return (
                          <button
                            key={`draft-${item.href}`}
                            type="button"
                            className={`${styles.commandItem} ${
                              index === activeCommandIndex ? styles.commandItemActive : ""
                            }`}
                            onClick={() => handleCommandSelect(item.href)}
                          >
                            <span>{item.label}</span>
                            <div className={styles.commandMeta}>
                              <span className={styles.commandMetaLabel}>{item.meta}</span>
                              <button
                                type="button"
                                className={styles.commandPin}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  togglePinnedPage({ label: item.label, href: item.href });
                                }}
                              >
                                {pinnedPages.some((entry) => entry.href === item.href)
                                  ? "Pinned"
                                  : "Pin"}
                              </button>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className={styles.commandSection}>
                    <span className={styles.commandSectionTitle}>All Shortcuts</span>
                    {filteredCommandItems.map((item) => {
                      const index = flattenedPaletteItems.findIndex(
                        (entry) => entry.href === item.href && entry.label === item.label
                      );
                      return (
                        <button
                          key={item.href}
                          type="button"
                          className={`${styles.commandItem} ${
                            index === activeCommandIndex ? styles.commandItemActive : ""
                          }`}
                          onClick={() => handleCommandSelect(item.href)}
                        >
                          <span>{item.label}</span>
                          <div className={styles.commandMeta}>
                            <button
                              type="button"
                              className={styles.commandPin}
                              onClick={(event) => {
                                event.stopPropagation();
                                togglePinnedPage({ label: item.label, href: item.href });
                              }}
                            >
                              {pinnedPages.some((entry) => entry.href === item.href)
                                ? "Pinned"
                                : "Pin"}
                            </button>
                            {item.badge ? (
                              <span className={styles.commandBadge}>{item.badge}</span>
                            ) : null}
                            <small>{item.href}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className={styles.commandEmpty}>
                  Tidak ada hasil untuk pencarian ini.
                </div>
              )}
            </div>

            <div className={styles.commandPaletteFooter}>
              {globalShortcuts.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={styles.shortcutHint}
                  onClick={() => handleCommandSelect(item.href)}
                >
                  <kbd>{item.key}</kbd>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
