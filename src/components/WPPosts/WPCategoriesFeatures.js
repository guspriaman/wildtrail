"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function WPCategoriesFeatures() {
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const perPage = 3; // tampilkan hanya 3 data

  // Cache settings
  const CACHE_KEY = "wp_features_category_cache";
  const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

  const saveCache = (payload) =>
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));

  const loadCache = () => {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw);
    if (Date.now() - cache.timestamp > CACHE_DURATION) return null;

    return cache;
  };

  // Fetch category features
  const fetchCategory = async () => {
    try {
      const res = await fetch(
        `https://backend.destinasian.co.id/wp-json/wp/v2/categories?slug=features&_embed`,
        { cache: "no-store" }
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data[0] || null;
    } catch (err) {
      console.error("Error loading categoryFeatures:", err);
      return null;
    }
  };

  // Fetch posts dari category
  const fetchPosts = async (catId) => {
    try {
      const res = await fetch(
        `https://backend.destinasian.co.id/wp-json/wp/v2/posts?categories=${catId}&_embed&per_page=${perPage}`,
        { cache: "no-store" }
      );
      if (!res.ok) return [];
      const data = await res.json();
      return data;
    } catch (err) {
      console.error("Error loading posts:", err);
      return [];
    }
  };

  useEffect(() => {
    const cache = loadCache();

    const loadData = async () => {
      setLoading(true);
      const freshCategory = await fetchCategory();
      if (!freshCategory) {
        setLoading(false);
        return;
      }

      const freshPosts = await fetchPosts(freshCategory.id);

      setCategory(freshCategory);
      setPosts(freshPosts);
      setLoading(false);

      saveCache({
        timestamp: Date.now(),
        category: freshCategory,
        posts: freshPosts,
      });
    };

    if (cache) {
      // tampilkan cache dulu
      setCategory(cache.category);
      setPosts(cache.posts);
      setLoading(false);

      // refresh data di background
      loadData();
    } else {
      // tidak ada cache, fetch langsung
      loadData();
    }
  }, []);

  const ImageWrapper = ({ src, alt }) => (
    <div
      style={{
        width: "100%",
        position: "relative",
        paddingTop: "75%",
        overflow: "hidden",
        borderRadius: "10px",
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );

  const getPrimaryCategory = (item) => {
    const categories =
      item._embedded?.["wp:term"]?.flatMap((t) =>
        t.filter((c) => c.taxonomy === "category")
      ) || [];
    return categories[0]?.name || "";
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
  };

  if (loading) return <p>Loading...</p>;
  if (!category) return <p>Category not found</p>;

  return (
    <div style={{ padding: "20px", maxWidth: "1300px", margin: "0 auto" }}>
      <h1 dangerouslySetInnerHTML={{ __html: category.name }} />
      {category.description && (
        <p dangerouslySetInnerHTML={{ __html: category.description }} />
      )}

      {posts.length > 0 && (
        <>
          <h2 style={{ marginTop: "40px" }}>Posts</h2>
          <div style={gridStyle}>
            {posts.map((post) => {
              const img =
                post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
              const primaryCat = getPrimaryCategory(post);

              return (
                <article
                  key={post.id}
                  style={{
                    border: "1px solid #ddd",
                    padding: "15px",
                    borderRadius: "10px",
                  }}
                >
                  {img && <ImageWrapper src={img} alt={post.title.rendered} />}
                  {primaryCat && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#888",
                        marginBottom: "4px",
                      }}
                    >
                      {primaryCat}
                    </p>
                  )}
                  <h3
                    dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                    style={{ marginTop: "4px" }}
                  />
                  {post.excerpt?.rendered && (
                    <p
                      dangerouslySetInnerHTML={{
                        __html: post.excerpt.rendered,
                      }}
                      style={{ fontSize: "14px", marginTop: "6px" }}
                    />
                  )}
                  <Link
                    href={post.link}
                    target="_blank"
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
                  </Link>
                </article>
              );
            })}
          </div>
        </>
      )}
      {posts.length === 0 && <p>No posts found.</p>}
    </div>
  );
}
