/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./DashboardPage.module.scss";
import type { AuthUser } from "@/src/types/user";
import type {
  CommentRecord,
  LikeSummaryRow,
  PostStatus,
  PostWithTagSummary,
} from "@/src/types/content";

type DashboardUserResponse = {
  user?: AuthUser | null;
};

type DashboardPost = PostWithTagSummary & {
  likes: number;
  commentCount: number;
  pendingCommentCount: number;
  createdAt: Date;
  updatedAt: Date;
  publishAt: Date | null;
  engagementScore: number;
};

type TimelineEntry = {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  href?: string;
  cta?: string;
};

type HighlightType = "engagement" | "likes" | "comments" | "latest";
type TimeRange = "daily" | "weekly" | "monthly" | "custom";
type LikesMap = Record<number, number>;
type CustomDateRange = {
  from: string;
  to: string;
};

type StatCard = {
  label: string;
  value: string;
  tone?: "primary" | "neutral" | "soft";
  detail: string;
};

type PerformanceItem = {
  label: string;
  value: number;
  sublabel: string;
  width: string;
};

type HealthIssue = {
  label: string;
  count: number;
  detail: string;
};

type ModerationActionState = Record<number, "approving" | "deleting" | undefined>;

const STATUS_LABELS: Record<PostStatus, string> = {
  draft: "Draft",
  published: "Published",
  scheduled: "Scheduled",
};

function formatCompactDate(value?: string | Date | null): string {
  if (!value) {
    return "Belum tersedia";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Belum tersedia";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value?: string | Date | null): string {
  if (!value) {
    return "Belum tersedia";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Belum tersedia";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function countCommentsByStatus(
  comments: CommentRecord[],
  status: CommentRecord["status"]
): Record<number, number> {
  return comments
    .filter((comment) => comment.status === status)
    .reduce<Record<number, number>>((acc, comment) => {
      acc[comment.post_id] = (acc[comment.post_id] || 0) + 1;
      return acc;
    }, {});
}

function isInsideTimeRange(
  date: Date,
  range: TimeRange,
  now: Date,
  customDate: CustomDateRange
): boolean {
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  if (range === "daily") {
    return date.toDateString() === now.toDateString();
  }

  if (range === "weekly") {
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    return date >= weekAgo;
  }

  if (range === "monthly") {
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }

  if (range === "custom") {
    const from = customDate.from ? new Date(customDate.from) : null;
    const to = customDate.to ? new Date(customDate.to) : null;

    if (from && date < from) {
      return false;
    }

    if (to) {
      const inclusiveTo = new Date(to);
      inclusiveTo.setHours(23, 59, 59, 999);
      if (date > inclusiveTo) {
        return false;
      }
    }
  }

  return true;
}

export default function AdminDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<PostWithTagSummary[]>([]);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [likesMap, setLikesMap] = useState<LikesMap>({});
  const [highlightType, setHighlightType] =
    useState<HighlightType>("engagement");
  const [timeRange, setTimeRange] = useState<TimeRange>("weekly");
  const [customDate, setCustomDate] = useState<CustomDateRange>({
    from: "",
    to: "",
  });
  const [moderationAction, setModerationAction] =
    useState<ModerationActionState>({});
  const [dashboardNow] = useState(() => Date.now());

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data: DashboardUserResponse) => {
        if (!data.user) {
          router.push("/admin/login");
          return;
        }

        setUser(data.user);
      })
      .catch(() => router.push("/admin/login"))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    async function loadData() {
      try {
        const [postRes, commentRes, likesRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/comments"),
          fetch("/api/likes/summary"),
        ]);

        const [postsData, commentsData, likesData]: [
          PostWithTagSummary[],
          CommentRecord[],
          LikeSummaryRow[],
        ] = await Promise.all([
          postRes.json(),
          commentRes.json(),
          likesRes.json(),
        ]);

        const likeMap = likesData.reduce<LikesMap>((acc, item) => {
          acc[item.id] = item.total_likes;
          return acc;
        }, {});

        setPosts(Array.isArray(postsData) ? postsData : []);
        setComments(Array.isArray(commentsData) ? commentsData : []);
        setLikesMap(likeMap);
      } catch (error) {
        console.error("Dashboard load error:", error);
      }
    }

    void loadData();
  }, []);

  const now = useMemo(() => new Date(), []);

  const approvedCommentCountMap = useMemo(
    () => countCommentsByStatus(comments, "approved"),
    [comments]
  );

  const pendingCommentCountMap = useMemo(
    () => countCommentsByStatus(comments, "pending"),
    [comments]
  );

  const dashboardPosts = useMemo<DashboardPost[]>(() => {
    return posts.map((post) => {
      const likes = likesMap[post.id] || 0;
      const commentCount = approvedCommentCountMap[post.id] || 0;
      const pendingCommentCount = pendingCommentCountMap[post.id] || 0;
      const createdAt = new Date(post.created_at || dashboardNow);
      const updatedAt = new Date(post.updated_at || post.created_at || dashboardNow);
      const publishAt = post.publish_at ? new Date(post.publish_at) : null;
      const ageInDays = Math.max(
        1,
        Math.floor((dashboardNow - createdAt.getTime()) / (1000 * 60 * 60 * 24))
      );
      const recencyBonus = Math.max(0, 10 - ageInDays);

      return {
        ...post,
        likes,
        commentCount,
        pendingCommentCount,
        createdAt,
        updatedAt,
        publishAt,
        engagementScore: likes * 2 + commentCount * 3 + recencyBonus,
      };
    });
  }, [
    approvedCommentCountMap,
    dashboardNow,
    likesMap,
    pendingCommentCountMap,
    posts,
  ]);

  const postMap = useMemo(() => {
    return dashboardPosts.reduce<Record<number, DashboardPost>>((acc, post) => {
      acc[post.id] = post;
      return acc;
    }, {});
  }, [dashboardPosts]);

  const filteredPosts = useMemo(
    () =>
      dashboardPosts.filter((post) =>
        isInsideTimeRange(post.createdAt, timeRange, now, customDate)
      ),
    [customDate, dashboardPosts, now, timeRange]
  );

  const filteredComments = useMemo(
    () =>
      comments.filter((comment) =>
        isInsideTimeRange(
          new Date(comment.created_at || dashboardNow),
          timeRange,
          now,
          customDate
        )
      ),
    [comments, customDate, dashboardNow, now, timeRange]
  );

  async function handleModeration(commentId: number, action: "approve" | "delete") {
    setModerationAction((current) => ({
      ...current,
      [commentId]: action === "approve" ? "approving" : "deleting",
    }));

    try {
      const response = await fetch(
        action === "approve" ? "/api/comments/approve" : "/api/comments/delete",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: commentId }),
        }
      );

      if (!response.ok) {
        throw new Error("Moderation action failed");
      }

      setComments((current) => {
        if (action === "approve") {
          return current.map((comment) =>
            comment.id === commentId
              ? {
                  ...comment,
                  status: "approved",
                }
              : comment
          );
        }

        return current.filter((comment) => comment.id !== commentId);
      });
    } catch (error) {
      console.error("Moderation error:", error);
    } finally {
      setModerationAction((current) => ({ ...current, [commentId]: undefined }));
    }
  }

  const filteredHighlightPosts = useMemo(() => {
    return [...filteredPosts]
      .sort((left, right) => {
        switch (highlightType) {
          case "engagement":
            return right.engagementScore - left.engagementScore;
          case "likes":
            return right.likes - left.likes;
          case "comments":
            return right.commentCount - left.commentCount;
          case "latest":
            return right.createdAt.getTime() - left.createdAt.getTime();
          default:
            return 0;
        }
      })
      .slice(0, 5);
  }, [filteredPosts, highlightType]);

  const topPostByCategory = useMemo(() => {
    const grouped: Record<string, DashboardPost> = {};

    filteredPosts.forEach((post) => {
      const category = post.category_name || "Tanpa Kategori";

      if (
        !grouped[category] ||
        post.commentCount > grouped[category].commentCount ||
        (post.commentCount === grouped[category].commentCount &&
          post.likes > grouped[category].likes)
      ) {
        grouped[category] = post;
      }
    });

    return Object.entries(grouped).slice(0, 6);
  }, [filteredPosts]);

  const recentUpdates = useMemo(
    () =>
      [...filteredPosts]
        .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
        .slice(0, 6),
    [filteredPosts]
  );

  const latestDrafts = useMemo(
    () =>
      dashboardPosts
        .filter((post) => post.status === "draft")
        .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
        .slice(0, 5),
    [dashboardPosts]
  );

  const scheduledPosts = useMemo(
    () =>
      dashboardPosts
        .filter(
          (post) =>
            post.status === "scheduled" &&
            post.publishAt &&
            !Number.isNaN(post.publishAt.getTime())
        )
        .sort((left, right) => {
          const leftTime = left.publishAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
          const rightTime = right.publishAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
          return leftTime - rightTime;
        })
        .slice(0, 5),
    [dashboardPosts]
  );

  const pendingComments = useMemo(
    () =>
      filteredComments
        .filter((comment) => comment.status === "pending")
        .sort(
          (left, right) =>
            new Date(right.created_at || 0).getTime() -
            new Date(left.created_at || 0).getTime()
        )
        .slice(0, 6),
    [filteredComments]
  );

  const statusDistribution = useMemo(() => {
    const totals = {
      published: filteredPosts.filter((post) => post.status === "published").length,
      draft: filteredPosts.filter((post) => post.status === "draft").length,
      scheduled: filteredPosts.filter((post) => post.status === "scheduled").length,
    };

    const totalPosts = Math.max(1, filteredPosts.length);

    return [
      {
        label: "Published",
        value: totals.published,
        width: `${(totals.published / totalPosts) * 100}%`,
      },
      {
        label: "Draft",
        value: totals.draft,
        width: `${(totals.draft / totalPosts) * 100}%`,
      },
      {
        label: "Scheduled",
        value: totals.scheduled,
        width: `${(totals.scheduled / totalPosts) * 100}%`,
      },
    ];
  }, [filteredPosts]);

  const activityTimeline = useMemo<TimelineEntry[]>(() => {
    const postEntries = filteredPosts.flatMap<TimelineEntry>((post) => {
      const entries: TimelineEntry[] = [
        {
          id: `updated-${post.id}`,
          title: post.title,
          description: `Post diupdate dalam status ${STATUS_LABELS[post.status]}`,
          timestamp: post.updatedAt,
          href: `/admin/posts/edit/${post.id}`,
          cta: "Open",
        },
      ];

      if (
        post.createdAt.getTime() !== post.updatedAt.getTime() &&
        post.createdAt.getTime() > dashboardNow - 1000 * 60 * 60 * 24 * 30
      ) {
        entries.push({
          id: `created-${post.id}`,
          title: post.title,
          description: "Post baru dibuat dan masuk ke alur editorial",
          timestamp: post.createdAt,
          href: `/admin/posts/edit/${post.id}`,
          cta: "Review",
        });
      }

      return entries;
    });

    const commentEntries = filteredComments.map<TimelineEntry>((comment) => ({
      id: `comment-${comment.id}`,
      title: comment.user_name,
      description:
        comment.status === "pending"
          ? `Komentar baru menunggu moderasi di ${postMap[comment.post_id]?.title || "post"}`
          : `Komentar ${comment.status} pada ${postMap[comment.post_id]?.title || "post"}`,
      timestamp: new Date(comment.created_at || dashboardNow),
      href: comment.status === "pending" ? "/admin/comments" : undefined,
      cta: comment.status === "pending" ? "Moderate" : undefined,
    }));

    return [...postEntries, ...commentEntries]
      .sort((left, right) => right.timestamp.getTime() - left.timestamp.getTime())
      .slice(0, 8);
  }, [dashboardNow, filteredComments, filteredPosts, postMap]);

  const categoryPerformance = useMemo<PerformanceItem[]>(() => {
    const grouped = filteredPosts.reduce<
      Record<string, { engagement: number; count: number }>
    >((acc, post) => {
      const label = post.category_name || "Tanpa Kategori";
      if (!acc[label]) {
        acc[label] = { engagement: 0, count: 0 };
      }

      acc[label].engagement += post.engagementScore;
      acc[label].count += 1;
      return acc;
    }, {});

    const items = Object.entries(grouped)
      .map(([label, data]) => ({
        label,
        value: data.engagement,
        sublabel: `${data.count} post aktif`,
      }))
      .sort((left, right) => right.value - left.value)
      .slice(0, 5);

    const maxValue = Math.max(1, ...items.map((item) => item.value));

    return items.map((item) => ({
      ...item,
      width: `${(item.value / maxValue) * 100}%`,
    }));
  }, [filteredPosts]);

  const authorPerformance = useMemo<PerformanceItem[]>(() => {
    const grouped = filteredPosts.reduce<
      Record<string, { engagement: number; count: number }>
    >((acc, post) => {
      const label =
        post.last_edited_by || post.author_name || "Editorial Team";
      if (!acc[label]) {
        acc[label] = { engagement: 0, count: 0 };
      }

      acc[label].engagement += post.engagementScore;
      acc[label].count += 1;
      return acc;
    }, {});

    const items = Object.entries(grouped)
      .map(([label, data]) => ({
        label,
        value: data.engagement,
        sublabel: `${data.count} update konten`,
      }))
      .sort((left, right) => right.value - left.value)
      .slice(0, 5);

    const maxValue = Math.max(1, ...items.map((item) => item.value));

    return items.map((item) => ({
      ...item,
      width: `${(item.value / maxValue) * 100}%`,
    }));
  }, [filteredPosts]);

  const contentHealth = useMemo<HealthIssue[]>(() => {
    const issues: HealthIssue[] = [
      {
        label: "Tanpa featured image",
        count: filteredPosts.filter((post) => !post.featured_image).length,
        detail: "Post yang butuh visual utama.",
      },
      {
        label: "Tanpa excerpt",
        count: filteredPosts.filter((post) => !post.excerpt?.trim()).length,
        detail: "Ringkasan konten belum diisi.",
      },
      {
        label: "Tanpa SEO title",
        count: filteredPosts.filter((post) => !post.seo_title?.trim()).length,
        detail: "Judul SEO belum dilengkapi.",
      },
      {
        label: "Tanpa meta description",
        count: filteredPosts.filter((post) => !post.meta_description?.trim()).length,
        detail: "Deskripsi pencarian belum ada.",
      },
      {
        label: "Tanpa kategori",
        count: filteredPosts.filter((post) => !post.category_name && !post.category_id)
          .length,
        detail: "Perlu klasifikasi editorial.",
      },
    ];

    return issues.sort((left, right) => right.count - left.count);
  }, [filteredPosts]);

  const periodLabel = useMemo(() => {
    if (timeRange === "daily") {
      return "Hari ini";
    }

    if (timeRange === "weekly") {
      return "7 hari terakhir";
    }

    if (timeRange === "monthly") {
      return "Bulan ini";
    }

    if (customDate.from || customDate.to) {
      return `${customDate.from || "..."} - ${customDate.to || "..."}`;
    }

    return "Periode kustom";
  }, [customDate.from, customDate.to, timeRange]);

  const stats = useMemo<StatCard[]>(() => {
    const publishedPosts = filteredPosts.filter(
      (post) => post.status === "published"
    ).length;
    const draftPosts = filteredPosts.filter((post) => post.status === "draft").length;
    const scheduledPostsTotal = filteredPosts.filter(
      (post) => post.status === "scheduled"
    ).length;
    const totalLikes = Object.values(likesMap).reduce(
      (sum, current) => sum + current,
      0
    );
    const approvedComments = filteredComments.filter(
      (comment) => comment.status === "approved"
    ).length;
    const pendingCommentsTotal = filteredComments.filter(
      (comment) => comment.status === "pending"
    ).length;

    return [
      {
        label: "Total Posts",
        value: String(filteredPosts.length),
        tone: "primary",
        detail: `${publishedPosts} published content aktif`,
      },
      {
        label: "Draft Queue",
        value: String(draftPosts),
        detail: `${scheduledPostsTotal} konten terjadwal siap tayang`,
      },
      {
        label: "Comments",
        value: String(approvedComments),
        tone: "soft",
        detail: `${pendingCommentsTotal} komentar menunggu moderasi`,
      },
      {
        label: "Total Likes",
        value: String(totalLikes),
        detail: "Akumulasi engagement seluruh artikel",
      },
    ];
  }, [filteredComments, filteredPosts, likesMap]);

  const quickActions = [
    {
      label: "Create Post",
      description: "Mulai artikel baru dengan editor utama.",
      href: "/admin/posts/create",
    },
    {
      label: "Manage Comments",
      description: "Moderasi komentar pending dengan cepat.",
      href: "/admin/comments",
    },
    {
      label: "Open Media Library",
      description: "Cek featured image dan asset aktif.",
      href: "/admin/gallery",
    },
    {
      label: "Manage Homepage",
      description: "Atur highlight dan hero utama situs.",
      href: "/admin/homepages",
    },
  ];

  if (loading) {
    return <div className={styles.loading}>Memuat dashboard...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>WildTrail CMS</span>
          <h1>Dashboard editorial yang lebih rapi, cepat, dan siap kerja.</h1>
          <p>
            Selamat datang, {user.name}. Hari ini kamu bisa memantau status
            konten, engagement, moderasi, dan prioritas editorial dari satu
            tempat.
          </p>
        </div>

        <div className={styles.heroMeta}>
          <div className={styles.heroMetaCard}>
            <span className={styles.metaLabel}>Role</span>
            <span className={styles.metaValue}>{user.role}</span>
          </div>
          <div className={styles.heroMetaCard}>
            <span className={styles.metaLabel}>Period</span>
            <span className={styles.metaValue}>{periodLabel}</span>
          </div>
          <div className={styles.heroMetaCard}>
            <span className={styles.metaLabel}>Today</span>
            <span className={styles.metaValue}>
              {formatCompactDate(new Date())}
            </span>
          </div>
        </div>
      </section>

      <section className={styles.globalFilters}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>Dashboard Range</span>
            <h2>Semua panel mengikuti periode ini</h2>
          </div>
        </div>

        <div className={styles.filterControls}>
          <select
            value={timeRange}
            onChange={(event) => setTimeRange(event.target.value as TimeRange)}
          >
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="custom">Custom</option>
          </select>

          {timeRange === "custom" && (
            <>
              <input
                type="date"
                value={customDate.from}
                onChange={(event) =>
                  setCustomDate((date) => ({ ...date, from: event.target.value }))
                }
              />
              <input
                type="date"
                value={customDate.to}
                onChange={(event) =>
                  setCustomDate((date) => ({ ...date, to: event.target.value }))
                }
              />
            </>
          )}
        </div>
      </section>

      <section className={styles.statsGrid}>
        {stats.map((item) => (
          <article
            key={item.label}
            className={`${styles.statCard} ${
              item.tone
                ? styles[`tone${item.tone[0].toUpperCase()}${item.tone.slice(1)}`]
                : ""
            }`}
          >
            <span className={styles.statLabel}>{item.label}</span>
            <strong className={styles.statValue}>{item.value}</strong>
            <p className={styles.statDetail}>{item.detail}</p>
          </article>
        ))}
      </section>

      <section className={styles.quickActionsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>Quick Actions</span>
            <h2>Shortcut penting untuk workflow harian</h2>
          </div>
        </div>

        <div className={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={styles.quickActionCard}
            >
              <span className={styles.quickActionLabel}>{action.label}</span>
              <span className={styles.quickActionDescription}>
                {action.description}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.dashboardStrip}>
        <article className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>Content Pulse</span>
              <h2>Distribusi status konten</h2>
            </div>
          </div>

          <div className={styles.distributionList}>
            {statusDistribution.map((item) => (
              <div key={item.label} className={styles.distributionItem}>
                <div className={styles.distributionMeta}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
                <div className={styles.distributionTrack}>
                  <div
                    className={styles.distributionFill}
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>Scheduled Queue</span>
              <h2>Konten terjadwal berikutnya</h2>
            </div>
          </div>

          <div className={styles.stackList}>
            {scheduledPosts.length ? (
              scheduledPosts.map((post) => (
                <div key={post.id} className={styles.stackItem}>
                  <div className={styles.stackContent}>
                    <strong>{post.title}</strong>
                    <p>{post.category_name || "Tanpa Kategori"}</p>
                    <span>Tayang {formatDateTime(post.publishAt)}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.miniButton}
                    onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                  >
                    Open
                  </button>
                </div>
              ))
            ) : (
              <div className={styles.empty}>Belum ada konten scheduled aktif.</div>
            )}
          </div>
        </article>
      </section>

      <section className={styles.analyticsGrid}>
        <article className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>Category Performance</span>
              <h2>Kategori paling produktif di periode ini</h2>
            </div>
          </div>

          <div className={styles.performanceList}>
            {categoryPerformance.length ? (
              categoryPerformance.map((item) => (
                <div key={item.label} className={styles.performanceItem}>
                  <div className={styles.performanceMeta}>
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.sublabel}</span>
                    </div>
                    <em>{item.value}</em>
                  </div>
                  <div className={styles.performanceTrack}>
                    <div
                      className={styles.performanceFill}
                      style={{ width: item.width }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className={styles.empty}>Belum ada data kategori untuk periode ini.</div>
            )}
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>Author Pulse</span>
              <h2>Kontributor yang paling aktif mendorong performa</h2>
            </div>
          </div>

          <div className={styles.performanceList}>
            {authorPerformance.length ? (
              authorPerformance.map((item) => (
                <div key={item.label} className={styles.performanceItem}>
                  <div className={styles.performanceMeta}>
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.sublabel}</span>
                    </div>
                    <em>{item.value}</em>
                  </div>
                  <div className={styles.performanceTrack}>
                    <div
                      className={styles.performanceFill}
                      style={{ width: item.width }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className={styles.empty}>Belum ada data author untuk periode ini.</div>
            )}
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionEyebrow}>Content Health</span>
              <h2>Checklist kualitas konten yang masih perlu dibereskan</h2>
            </div>
          </div>

          <div className={styles.healthList}>
            {contentHealth.map((issue) => (
              <div key={issue.label} className={styles.healthItem}>
                <div className={styles.healthCount}>{issue.count}</div>
                <div className={styles.healthContent}>
                  <strong>{issue.label}</strong>
                  <span>{issue.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className={styles.mainGrid}>
        <div className={styles.primaryColumn}>
          <article className={styles.panel}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Performance Radar</span>
                <h2>Highlight posts yang paling layak dipantau</h2>
              </div>
            </div>

            <div className={styles.filters}>
              <select
                value={highlightType}
                onChange={(event) =>
                  setHighlightType(event.target.value as HighlightType)
                }
              >
                <option value="engagement">Engagement Tertinggi</option>
                <option value="likes">Paling Disukai</option>
                <option value="comments">Paling Banyak Komentar</option>
                <option value="latest">Terbaru</option>
              </select>
            </div>

            <div className={styles.highlightList}>
              {filteredHighlightPosts.length ? (
                filteredHighlightPosts.map((post, index) => (
                  <div key={post.id} className={styles.highlightItem}>
                    <div className={styles.rankBadge}>{index + 1}</div>

                    <div className={styles.thumb}>
                      {post.featured_image ? (
                        <img src={post.featured_image} alt={post.title} />
                      ) : (
                        <div className={styles.noImage}>No Image</div>
                      )}
                    </div>

                    <div className={styles.itemContent}>
                      <div className={styles.itemHeader}>
                        <div>
                          <h3>{post.title}</h3>
                          <p>
                            {post.category_name || "Tanpa Kategori"} /{" "}
                            {STATUS_LABELS[post.status]}
                          </p>
                        </div>

                        <div className={styles.metricRow}>
                          <span>Likes {post.likes}</span>
                          <span>Komentar {post.commentCount}</span>
                          <span>Score {post.engagementScore}</span>
                        </div>
                      </div>

                      <div className={styles.itemFooter}>
                        <span>
                          Publish {formatCompactDate(post.publishAt || post.createdAt)}
                        </span>
                        <span>Update {formatCompactDate(post.updatedAt)}</span>
                      </div>
                    </div>

                    <div className={styles.itemActions}>
                      <Link href={`/posts/${post.id}`} target="_blank">
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.empty}>
                  Belum ada data highlight untuk filter ini.
                </div>
              )}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Category Leaders</span>
                <h2>Post paling kuat di setiap kategori</h2>
              </div>
            </div>

            <div className={styles.categoryGrid}>
              {topPostByCategory.length ? (
                topPostByCategory.map(([category, post]) => (
                  <div key={category} className={styles.categoryCard}>
                    <div className={styles.categoryMedia}>
                      {post.featured_image ? (
                        <img src={post.featured_image} alt={post.title} />
                      ) : (
                        <div className={styles.noImage}>No Image</div>
                      )}
                    </div>

                    <div className={styles.categoryBody}>
                      <span className={styles.categoryLabel}>{category}</span>
                      <h3>{post.title}</h3>
                      <p>
                        {post.commentCount} komentar approved / {post.likes} likes
                      </p>

                      <button
                        type="button"
                        onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                      >
                        Edit Post
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.empty}>
                  Belum ada post kategori yang bisa ditampilkan.
                </div>
              )}
            </div>
          </article>
        </div>

        <aside className={styles.secondaryColumn}>
          <article className={styles.panel}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Moderation</span>
                <h2>Queue komentar yang butuh perhatian</h2>
              </div>
              <Link href="/admin/comments" className={styles.textLink}>
                Lihat semua
              </Link>
            </div>

            <div className={styles.stackList}>
              {pendingComments.length ? (
                pendingComments.map((comment) => (
                  <div key={comment.id} className={styles.stackItem}>
                    <div className={styles.stackContent}>
                      <strong>{comment.user_name}</strong>
                      <p>{comment.comment}</p>
                      <span>
                        {postMap[comment.post_id]?.title || "Post tidak ditemukan"}
                      </span>
                      <span>{formatDateTime(comment.created_at)}</span>
                    </div>

                    <div className={styles.actionStack}>
                      <button
                        type="button"
                        className={styles.miniButton}
                        disabled={Boolean(moderationAction[comment.id])}
                        onClick={() => void handleModeration(comment.id, "approve")}
                      >
                        {moderationAction[comment.id] === "approving"
                          ? "Approving..."
                          : "Approve"}
                      </button>
                      <button
                        type="button"
                        className={styles.miniButtonSubtle}
                        disabled={Boolean(moderationAction[comment.id])}
                        onClick={() => void handleModeration(comment.id, "delete")}
                      >
                        {moderationAction[comment.id] === "deleting"
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.empty}>
                  Tidak ada komentar pending saat ini.
                </div>
              )}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Activity Timeline</span>
                <h2>Pergerakan terbaru di ruang editorial</h2>
              </div>
            </div>

            <div className={styles.timeline}>
              {activityTimeline.map((entry) => (
                <div key={entry.id} className={styles.timelineItem}>
                  <div className={styles.timelineDot} />
                  <div className={styles.timelineContent}>
                    <strong>{entry.title}</strong>
                    <p>{entry.description}</p>
                    <span>{formatDateTime(entry.timestamp)}</span>
                  </div>
                  {entry.href ? (
                    <button
                      type="button"
                      className={styles.miniButton}
                      onClick={() => router.push(entry.href as string)}
                    >
                      {entry.cta || "Open"}
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Recent Updates</span>
                <h2>Konten yang paling terakhir disentuh</h2>
              </div>
            </div>

            <div className={styles.stackList}>
              {recentUpdates.map((post) => (
                <div key={post.id} className={styles.stackItem}>
                  <div className={styles.stackContent}>
                    <strong>{post.title}</strong>
                    <p>
                      {post.category_name || "Tanpa Kategori"} /{" "}
                      {STATUS_LABELS[post.status]}
                    </p>
                    <span>Update {formatDateTime(post.updatedAt)}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.miniButton}
                    onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Draft Queue</span>
                <h2>Draft yang siap diselesaikan</h2>
              </div>
            </div>

            <div className={styles.stackList}>
              {latestDrafts.length ? (
                latestDrafts.map((post) => (
                  <div key={post.id} className={styles.stackItem}>
                    <div className={styles.stackContent}>
                      <strong>{post.title}</strong>
                      <p>{post.category_name || "Tanpa Kategori"}</p>
                      <span>Terakhir diubah {formatCompactDate(post.updatedAt)}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.miniButton}
                      onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                    >
                      Continue
                    </button>
                  </div>
                ))
              ) : (
                <div className={styles.empty}>Tidak ada draft aktif.</div>
              )}
            </div>
          </article>
        </aside>
      </section>
    </div>
  );
}
