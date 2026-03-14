/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./AdminDashboard.module.scss";
import type { AuthUser } from "@/src/types/user";
import type {
  CommentRecord,
  LikeSummaryRow,
  PostWithTagSummary,
} from "@/src/types/content";

type DashboardUserResponse = {
  user?: AuthUser | null;
};

type DashboardPost = PostWithTagSummary & {
  likes: number;
  commentCount: number;
  createdAt: Date;
  engagementScore: number;
};

type HighlightType = "engagement" | "likes" | "comments" | "latest";
type TimeRange = "daily" | "weekly" | "monthly" | "custom";
type LikesMap = Record<number, number>;
type CustomDateRange = {
  from: string;
  to: string;
};

function countApprovedCommentsByPost(
  comments: CommentRecord[]
): Record<number, number> {
  return comments
    .filter((comment) => comment.status === "approved")
    .reduce<Record<number, number>>((acc, comment) => {
      acc[comment.post_id] = (acc[comment.post_id] || 0) + 1;
      return acc;
    }, {});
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
          LikeSummaryRow[]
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

  const now = new Date();
  const highlightPosts: DashboardPost[] = (() => {
    const enriched = posts.map<DashboardPost>((post) => {
      const approvedComments = comments.filter(
        (comment) => comment.post_id === post.id && comment.status === "approved"
      );

      const likes = likesMap[post.id] || 0;
      const commentCount = approvedComments.length;
      const createdAt = new Date(post.created_at || dashboardNow);
      const ageInDays = Math.max(
        1,
        Math.floor((dashboardNow - createdAt.getTime()) / (1000 * 60 * 60 * 24))
      );
      const recencyBonus = Math.max(0, 10 - ageInDays);

      return {
        ...post,
        likes,
        commentCount,
        createdAt,
        engagementScore: likes * 2 + commentCount * 3 + recencyBonus,
      };
    });

    const filtered = enriched.filter((post) => {
      const createdAt = post.createdAt;

      if (timeRange === "daily") {
        return createdAt.toDateString() === now.toDateString();
      }

      if (timeRange === "weekly") {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);
        return createdAt >= weekAgo;
      }

      if (timeRange === "monthly") {
        return (
          createdAt.getMonth() === now.getMonth() &&
          createdAt.getFullYear() === now.getFullYear()
        );
      }

      if (timeRange === "custom") {
        const from = customDate.from ? new Date(customDate.from) : null;
        const to = customDate.to ? new Date(customDate.to) : null;
        if (from && createdAt < from) return false;
        if (to && createdAt > to) return false;
      }

      return true;
    });

    return [...filtered]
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
  })();

  const topPostByCategory = (() => {
    const commentCountMap = countApprovedCommentsByPost(comments);
    const grouped: Record<
      string,
      PostWithTagSummary & { commentCount: number }
    > = {};

    posts.forEach((post) => {
      const category = post.category_name || "Tanpa Kategori";
      const commentCount = commentCountMap[post.id] || 0;

      if (!grouped[category] || commentCount > grouped[category].commentCount) {
        grouped[category] = {
          ...post,
          commentCount,
        };
      }
    });

    return Object.entries(grouped);
  })();

  if (loading) return <div className={styles.loading}>Memuat...</div>;
  if (!user) return null;

  return (
    <div className={styles.container}>
      <h1>Dashboard</h1>
      <p>
        Selamat datang, <strong>{user.name}</strong> · Role: {user.role}
      </p>

      <section className={styles.highlightBox}>
        <h2>Highlight Posts</h2>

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

        <ul className={styles.highlightList}>
          {highlightPosts.length ? (
            highlightPosts.map((post, index) => (
              <li key={post.id}>
                <div className={styles.thumb}>
                  {post.featured_image ? (
                    <img src={post.featured_image} alt={post.title} />
                  ) : (
                    <div className={styles.noImage}>No Image</div>
                  )}
                </div>

                <div className={styles.info}>
                  <strong>
                    {index + 1}. {post.title}
                  </strong>
                  <small>
                    Likes {post.likes} · Komentar {post.commentCount} · Score{" "}
                    {post.engagementScore}
                  </small>
                </div>
                <div className={styles.actions}>
                  <Link href={`/posts/${post.id}`} target="_blank">
                    <button className={styles.viewBtn}>View</button>
                  </Link>

                  <button
                    className={styles.editBtn}
                    onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                  >
                    Edit
                  </button>
                </div>
              </li>
            ))
          ) : (
            <li className={styles.empty}>Tidak ada data highlight</li>
          )}
        </ul>
      </section>

      <section className={styles.highlightSection}>
        <h2>Top Post per Kategori</h2>

        <div className={styles.categoryGrid}>
          {topPostByCategory.map(([category, post]) => (
            <div key={category} className={styles.card}>
              <div className={styles.imageWrapper}>
                {post.featured_image ? (
                  <img src={post.featured_image} alt={post.title} />
                ) : (
                  <div className={styles.noImage}>No Image</div>
                )}
              </div>

              <div className={styles.cardBody}>
                <span className={styles.category}>{category}</span>
                <small className={styles.categoryDesc}>
                  Berdasarkan komentar approved terbanyak
                </small>

                <h3>{post.title}</h3>

                <div className={styles.meta}>
                  {post.commentCount} komentar
                </div>

                <button
                  onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                >
                  Edit Post
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
