"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CategoryPostList from "@/src/components/post/CategoryPostList";
import type { PostWithMetrics } from "@/src/types/content";

export default function CategoryPage() {
  const params = useParams<{ category: string | string[] }>();
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  const [posts, setPosts] = useState<PostWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!category) return;

    let active = true;

    async function loadPostsByCategory(categoryValue: string) {
      try {
        const isId = /^\d+$/.test(categoryValue);
        const res = await fetch(
          `/api/posts/category?${isId ? "id" : "slug"}=${categoryValue}`,
          { cache: "no-store" }
        );

        if (!res.ok) {
          throw new Error(`Gagal mengambil post kategori: ${res.status}`);
        }

        const data: PostWithMetrics[] = await res.json();
        if (!active) return;
        setPosts(Array.isArray(data) ? data : []);
        setError(null);
      } catch (fetchError) {
        console.error(fetchError);
        if (!active) return;
        setError("Gagal memuat post kategori.");
        setPosts([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPostsByCategory(category);

    return () => {
      active = false;
    };
  }, [category]);

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading posts...</p>;
  }

  if (error) {
    return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;
  }

  return (
    <main style={{ padding: "40px 0" }}>
      <CategoryPostList posts={posts} />
    </main>
  );
}
