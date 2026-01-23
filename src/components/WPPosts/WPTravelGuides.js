"use client";

import { useEffect, useState } from "react";

export default function WPTravelGuides() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const perPage = 12;

  // ==== CACHE SETTINGS ====
  const CACHE_KEY = "wp_travel_guides_cache";
  const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

  // ===== DEDUPE =====
  function dedupe(arr) {
    const map = new Map();
    arr.forEach((item) => map.set(item.id, item));
    return [...map.values()];
  }

  // ===== SAVE CACHE =====
  function saveCache(posts, totalPages) {
    const payload = {
      timestamp: Date.now(),
      posts,
      totalPages,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  }

  // ===== LOAD CACHE =====
  function loadCache() {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw);

    if (Date.now() - cache.timestamp > CACHE_DURATION) {
      console.log("⏳ Cache expired");
      return null;
    }

    console.log("⚡ WPTravelGuides loaded from cache");
    return cache;
  }

  // ===== LOAD FROM SERVER =====
  async function loadPage(p) {
    setLoading(true);

    try {
      const res = await fetch(
        `https://backend.destinasian.co.id/wp-json/wp/v2/travel-guide?_embed&per_page=${perPage}&page=${p}`,
        {
          cache: "no-store",
        }
      );

      if (!res.ok) return;

      const data = await res.json();
      const totalHeader = res.headers.get("X-WP-TotalPages");
      const nextTotal = totalHeader ? Number(totalHeader) : totalPages;

      const merged = dedupe([...posts, ...data]);

      setPosts(merged);
      setTotalPages(nextTotal);

      saveCache(merged, nextTotal);
    } catch (err) {
      console.error("Error loading travel guides", err);
    } finally {
      setLoading(false);
    }
  }

  // ===== MIMIC "cache-and-network" =====
  useEffect(() => {
    const cache = loadCache();

    if (cache) {
      // 1️⃣ muat cache dulu
      setPosts(cache.posts);
      setTotalPages(cache.totalPages);
      setLoading(false);

      // 2️⃣ fetch fresh
      loadPage(1);
    } else {
      // 3️⃣ tanpa cache → fetch normal
      loadPage(1);
    }
  }, []);

  // Pagination
  const handleLoadMore = () => {
    if (page < totalPages) {
      const next = page + 1;
      setPage(next);
      loadPage(next);
    }
  };

  if (loading && posts.length === 0) return <p>Loading...</p>;

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "1400px",
        margin: "0 auto",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>
        Travel Guides — Showing {posts.length} items
      </h2>

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
        }}
      >
        {posts.map((post) => {
          const featured =
            post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

          return (
            <article
              key={post.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "15px",
              }}
            >
              {featured && (
                <img
                  src={featured}
                  alt={post.title?.rendered}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
              )}

              {/* TAXONOMY (kategori CPT travel-guide jika ada) */}
              {post?._embedded?.["wp:term"]?.[0] && (
                <div style={{ marginTop: "10px", marginBottom: "10px" }}>
                  {post._embedded["wp:term"][0].map((cat) => (
                    <a
                      key={cat.id}
                      href={cat.link}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        background: "#50c5b6",
                        padding: "3px 8px",
                        color: "#fff",
                        borderRadius: "4px",
                        marginRight: "6px",
                        fontSize: "12px",
                        textDecoration: "none",
                      }}
                    >
                      {cat.name}
                    </a>
                  ))}
                </div>
              )}

              <h3
                dangerouslySetInnerHTML={{ __html: post.title?.rendered }}
                style={{ marginTop: "10px" }}
              />

              <div
                dangerouslySetInnerHTML={{
                  __html: post.excerpt?.rendered,
                }}
                style={{ color: "#555" }}
              />

              <a
                href={post.link}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: "10px",
                  padding: "10px 15px",
                  backgroundColor: "#50c5b6",
                  color: "#fff",
                  borderRadius: "5px",
                }}
              >
                Read More
              </a>
            </article>
          );
        })}
      </div>

      {page < totalPages && (
        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <button
            onClick={handleLoadMore}
            disabled={loading}
            style={{
              padding: "12px 20px",
              background: "#50c5b6",
              color: "#fff",
              borderRadius: "7px",
              fontSize: "16px",
            }}
          >
            {loading ? "Loading..." : "View More"}
          </button>
        </div>
      )}
    </div>
  );
}
