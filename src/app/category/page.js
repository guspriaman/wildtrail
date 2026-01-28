"use client";

import { useEffect, useState } from "react";
import CategoryPostList from "@/src/components/post/CategoryPostList";

export default function CategoryIndexPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadAllPosts() {
    try {
      const res = await fetch("/api/posts/published", { cache: "no-store" });
      if (!res.ok) throw new Error(`Gagal mengambil post: ${res.status}`);
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat post.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllPosts();
  }, []);

  if (loading) return <p style={{ textAlign: "center" }}>Loading posts...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;

  return (
    <main style={{ padding: "40px 0" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Semua Post</h2>
      <CategoryPostList posts={posts} />
    </main>
  );
}
