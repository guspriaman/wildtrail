"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import styles from "./AdminDashboard.module.scss";
import Link from "next/link";

export default function AdminDashboard() {
  const router = useRouter();

  /* ================= STATE ================= */
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [likesMap, setLikesMap] = useState({});

  /* ================= HIGHLIGHT FILTER ================= */
  const [highlightType, setHighlightType] = useState("engagement");
  const [timeRange, setTimeRange] = useState("weekly");
  const [customDate, setCustomDate] = useState({ from: "", to: "" });

  /* ================= AUTH ================= */
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.user) {
          router.push("/admin/login");
          return;
        }
        setUser(data.user);
      })
      .catch(() => router.push("/admin/login"))
      .finally(() => setLoading(false));
  }, [router]);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    async function loadData() {
      try {
        const [postRes, commentRes, likesRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/comments"),
          fetch("/api/likes/summary"),
        ]);

        const postsData = await postRes.json();
        const commentsData = await commentRes.json();
        const likesData = await likesRes.json();

        const likeMap = likesData.reduce((acc, item) => {
          acc[item.id] = item.total_likes;
          return acc;
        }, {});

        setPosts(postsData || []);
        setComments(commentsData || []);
        setLikesMap(likeMap);
      } catch (err) {
        console.error("Dashboard load error:", err);
      }
    }

    loadData();
  }, []);

  /* ================= HELPERS ================= */
  function enrichPosts(posts, comments, likesMap) {
    const now = Date.now();

    return posts.map((post) => {
      const approvedComments = comments.filter(
        (c) => c.post_id === post.id && c.status === "approved"
      );

      const likes = likesMap[post.id] || 0;
      const commentCount = approvedComments.length;

      const createdAt = new Date(post.created_at);
      const ageInDays = Math.max(
        1,
        Math.floor((now - createdAt.getTime()) / (1000 * 60 * 60 * 24))
      );

      const recencyBonus = Math.max(0, 10 - ageInDays);

      const engagementScore = likes * 2 + commentCount * 3 + recencyBonus;

      return {
        ...post,
        likes,
        commentCount,
        createdAt,
        engagementScore,
      };
    });
  }

  function filterByDate(posts) {
    const now = new Date();

    return posts.filter((post) => {
      const d = post.createdAt;

      if (timeRange === "daily") {
        return d.toDateString() === now.toDateString();
      }

      if (timeRange === "weekly") {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);
        return d >= weekAgo;
      }

      if (timeRange === "monthly") {
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      }

      if (timeRange === "custom") {
        const from = customDate.from ? new Date(customDate.from) : null;
        const to = customDate.to ? new Date(customDate.to) : null;
        if (from && d < from) return false;
        if (to && d > to) return false;
      }

      return true;
    });
  }

  function sortPosts(posts) {
    switch (highlightType) {
      case "engagement":
        return [...posts].sort((a, b) => b.engagementScore - a.engagementScore);
      case "likes":
        return [...posts].sort((a, b) => b.likes - a.likes);
      case "comments":
        return [...posts].sort((a, b) => b.commentCount - a.commentCount);
      case "latest":
        return [...posts].sort((a, b) => b.createdAt - a.createdAt);
      default:
        return posts;
    }
  }

  /* ================= HIGHLIGHT POSTS ================= */
  const highlightPosts = useMemo(() => {
    const enriched = enrichPosts(posts, comments, likesMap);
    const filtered = filterByDate(enriched);
    return sortPosts(filtered).slice(0, 5);
  }, [posts, comments, likesMap, highlightType, timeRange, customDate]);

  /* ================= TOP POST PER CATEGORY ================= */
  const topPostByCategory = useMemo(() => {
    const approvedComments = comments.filter((c) => c.status === "approved");

    const commentCountMap = approvedComments.reduce((acc, c) => {
      acc[c.post_id] = (acc[c.post_id] || 0) + 1;
      return acc;
    }, {});

    const grouped = {};

    posts.forEach((post) => {
      const category = post.category_name || "Tanpa Kategori";
      const count = commentCountMap[post.id] || 0;

      if (!grouped[category] || count > grouped[category].commentCount) {
        grouped[category] = {
          ...post,
          commentCount: count,
        };
      }
    });

    return Object.entries(grouped);
  }, [posts, comments]);

  /* ================= RENDER ================= */
  if (loading) return <div className={styles.loading}>Memuat...</div>;
  if (!user) return null;

  return (
    <div className={styles.container}>
      <h1>Dashboard</h1>
      <p>
        Selamat datang, <strong>{user.name}</strong> · Role: {user.role}
      </p>

      {/* ================= HIGHLIGHT ================= */}
      <section className={styles.highlightBox}>
        <h2>🔥 Highlight Posts</h2>

        <div className={styles.filters}>
          <select
            value={highlightType}
            onChange={(e) => setHighlightType(e.target.value)}
          >
            <option value="engagement">🔥 Engagement Tertinggi</option>
            <option value="likes">👍 Paling Disukai</option>
            <option value="comments">💬 Paling Banyak Komentar</option>
            <option value="latest">🆕 Terbaru</option>
          </select>

          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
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
                onChange={(e) =>
                  setCustomDate((d) => ({ ...d, from: e.target.value }))
                }
              />
              <input
                type="date"
                value={customDate.to}
                onChange={(e) =>
                  setCustomDate((d) => ({ ...d, to: e.target.value }))
                }
              />
            </>
          )}
        </div>

        <ul className={styles.highlightList}>
          {highlightPosts.length ? (
            highlightPosts.map((post, i) => (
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
                    {i + 1}. {post.title}
                  </strong>
                  <small>
                    👍 {post.likes} · 💬 {post.commentCount} · ⭐ Score{" "}
                    {post.engagementScore}
                  </small>
                </div>
                {/* <Link href={`/posts/${post.id}`} target="_blank">
                  <button className={styles.viewBtn}>View</button>
                </Link>

                <button
                  onClick={() => router.push(`/admin/posts/edit/${post.id}`)}
                >
                  Edit
                </button> */}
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

      {/* ================= TOP CATEGORY ================= */}
      <section className={styles.highlightSection}>
        <h2>🏆 Top Post per Kategori</h2>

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
                  💬 {post.commentCount} komentar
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
