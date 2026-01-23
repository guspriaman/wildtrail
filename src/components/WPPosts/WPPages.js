"use client";

import { useEffect, useState } from "react";

export default function WPPages() {
  const [pages, setPages] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const perPage = 12;
  const CACHE_KEY = "wp_pages_cache";
  const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

  // Menghapus duplikasi
  function dedupe(arr) {
    const map = new Map();
    arr.forEach((item) => map.set(item.id, item));
    return [...map.values()];
  }

  // Simpan ke cache
  function saveCache(data, totalPages) {
    const payload = {
      timestamp: Date.now(),
      pages: data,
      totalPages,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  }

  // Ambil cache jika masih valid
  function loadCache() {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw);
    if (Date.now() - cache.timestamp > CACHE_DURATION) {
      console.log("⏳ Cache expired, fetching new data...");
      return null;
    }

    console.log("⚡ Loaded from cache");
    return cache;
  }

  async function loadPage(p) {
    setLoading(true);

    try {
      const res = await fetch(
        `https://staging.destinasian.com/wp-json/wp/v2/pages?_embed&per_page=${perPage}&page=${p}`,
        {
          cache: "no-store", // karena cache kita manual
        }
      );

      if (!res.ok) return;

      const data = await res.json();
      const totalHeader = res.headers.get("X-WP-TotalPages");

      const nextTotalPages = totalHeader ? Number(totalHeader) : totalPages;

      const merged = dedupe([...pages, ...data]);

      setPages(merged);
      setTotalPages(nextTotalPages);

      // Simpan update ke cache
      saveCache(merged, nextTotalPages);
    } catch (err) {
      console.error("Error loading pages", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // 1️⃣ Cek cache dulu
    const cache = loadCache();

    if (cache) {
      setPages(cache.pages);
      setTotalPages(cache.totalPages);
      setLoading(false);
      return;
    }

    // 2️⃣ Jika tidak ada cache → fetch fresh
    loadPage(page);
  }, []);

  const handleLoadMore = () => {
    if (page < totalPages) {
      const next = page + 1;
      setPage(next);
      loadPage(next);
    }
  };

  if (loading && pages.length === 0) return <p>Loading...</p>;

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "1400px",
        margin: "0 auto",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>
        WordPress Pages — Showing {pages.length} items
      </h2>

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
        }}
      >
        {pages.map((pageData) => {
          const featured =
            pageData?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

          return (
            <article
              key={pageData.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "15px",
              }}
            >
              {featured && (
                <img
                  src={featured}
                  alt={pageData.title?.rendered}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
              )}

              <h3
                dangerouslySetInnerHTML={{ __html: pageData.title.rendered }}
                style={{ marginTop: "10px" }}
              />

              <div
                dangerouslySetInnerHTML={{
                  __html: pageData.excerpt?.rendered || "",
                }}
                style={{ color: "#555" }}
              />

              <a
                href={pageData.link}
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
