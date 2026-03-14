"use client";

import { useEffect, useState } from "react";
import CategoryPostList from "@/src/components/post/CategoryPostList";
import type { PostWithMetrics } from "@/src/types/content";

export default function CategoryIndexPage() {
  const [posts, setPosts] = useState<PostWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAllPosts() {
      try {
        const res = await fetch("/api/posts/published", { cache: "no-store" });
        if (!res.ok) throw new Error(`Gagal mengambil post: ${res.status}`);
        const data: PostWithMetrics[] = await res.json();
        if (!active) return;
        setPosts(Array.isArray(data) ? data : []);
      } catch (fetchError) {
        console.error(fetchError);
        if (!active) return;
        setError("Gagal memuat post.");
        setPosts([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadAllPosts();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading posts...</p>;
  }

  if (error) {
    return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;
  }

  return (
    <main style={{ padding: "40px 0" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Semua Post</h2>
      <CategoryPostList posts={posts} />
    </main>
  );
}
