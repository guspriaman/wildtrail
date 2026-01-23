"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function WPCategories() {
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const perPage = 20;

  // ==== Cache Settings ====
  const CACHE_KEY = "wp_categories_cache";
  const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

  function dedupe(arr) {
    const map = new Map();
    arr.forEach((item) => map.set(item.id, item));
    return [...map.values()];
  }

  // Save cache
  function saveCache(categories, totalPages) {
    const payload = {
      timestamp: Date.now(),
      categories,
      totalPages,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  }

  // Load cache
  function loadCache() {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw);

    if (Date.now() - cache.timestamp > CACHE_DURATION) {
      console.log("⏳ Categories cache expired");
      return null;
    }

    console.log("⚡ Loaded categories from cache");
    return cache;
  }

  // Fetch categories
  async function loadPage(p) {
    setLoading(true);

    try {
      const res = await fetch(
        `https://backend.destinasian.co.id/wp-json/wp/v2/categories?per_page=${perPage}&page=${p}`,
        { cache: "no-store" }
      );

      if (!res.ok) return;

      const data = await res.json();
      const totalHeader = res.headers.get("X-WP-TotalPages");
      const nextTotal = totalHeader ? Number(totalHeader) : totalPages;

      const merged = dedupe([...categories, ...data]);

      setCategories(merged);
      setTotalPages(nextTotal);

      // Simpan ke cache
      saveCache(merged, nextTotal);
    } catch (err) {
      console.error("Error loading categories", err);
    } finally {
      setLoading(false);
    }
  }

  // Load on mount
  useEffect(() => {
    const cache = loadCache();

    if (cache) {
      setCategories(cache.categories);
      setTotalPages(cache.totalPages);
      setLoading(false);

      // fetch fresh
      loadPage(1);
    } else {
      loadPage(1);
    }
  }, []);

  const handleLoadMore = () => {
    if (page < totalPages) {
      const next = page + 1;
      setPage(next);
      loadPage(next);
    }
  };

  if (loading && categories.length === 0) return <p>Loading...</p>;

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>
        WordPress Categories — {categories.length} categories loaded
      </h2>

      {/* CATEGORY LIST */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "15px",
        }}
      >
        {categories.map((cat) => (
          //   <a
          //     key={cat.id}
          //     href={cat.link}
          //     target="_blank"
          //     rel="noreferrer"
          //     style={{
          //       border: "1px solid #ddd",
          //       padding: "15px",
          //       borderRadius: "8px",
          //       textDecoration: "none",
          //       color: "#333",
          //       background: "#f7f7f7",
          //     }}
          //   >
          <Link
            key={cat.id}
            href={`/wp-category/${cat.id}`}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              borderRadius: "8px",
              textDecoration: "none",
              color: "#333",
              background: "#f7f7f7",
            }}
          >
            <h3 dangerouslySetInnerHTML={{ __html: cat.name }} />
            {cat.description && (
              <p
                dangerouslySetInnerHTML={{ __html: cat.description }}
                style={{ fontSize: "14px", marginTop: "6px" }}
              />
            )}
            <p style={{ marginTop: "8px", fontSize: "13px", color: "#555" }}>
              {cat.count} posts
            </p>
            {/* </a> */}
          </Link>
        ))}
      </div>

      {page < totalPages && (
        <div style={{ textAlign: "center", marginTop: "25px" }}>
          <button
            onClick={handleLoadMore}
            style={{
              padding: "10px 16px",
              background: "#50c5b6",
              color: "#fff",
              borderRadius: "8px",
            }}
          >
            {loading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
    </div>
  );
}
