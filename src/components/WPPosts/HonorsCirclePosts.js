"use client";

import { useEffect, useState } from "react";

export default function HonorsCirclePosts() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const perPage = 12;

  function dedupe(arr) {
    const map = new Map();
    arr.forEach((item) => map.set(item.id, item));
    return [...map.values()];
  }

  async function loadPage(p) {
    setLoading(true);
    try {
      const res = await fetch(
        `https://staging.destinasian.com/wp-json/wp/v2/honors-circle?_embed&per_page=${perPage}&page=${p}`
      );

      if (!res.ok) return;

      const data = await res.json();
      const totalHeader = res.headers.get("X-WP-TotalPages");
      if (totalHeader) setTotalPages(Number(totalHeader));

      setPosts((prev) => dedupe([...prev, ...data]));
    } catch (err) {
      console.error("Error loading CPT honors-circle", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPage(page);
  }, []);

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
        Honors Circle — Showing {posts.length} items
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

              <h3
                dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                style={{ marginTop: "10px" }}
              />

              <div
                dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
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
