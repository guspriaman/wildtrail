"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CategoryPostList from "@/src/components/post/CategoryPostList";
import type { PostWithMetrics } from "@/src/types/content";

function resolveTagQuery(tagParam: string): string {
  if (/^\d+-/.test(tagParam)) {
    return `id=${tagParam.split("-")[0]}`;
  }

  if (/^\d+$/.test(tagParam)) {
    return `id=${tagParam}`;
  }

  return `slug=${tagParam}`;
}

export default function TagPage() {
  const params = useParams<{ tags: string | string[] }>();
  const currentTag = Array.isArray(params.tags) ? params.tags[0] : params.tags;

  const [posts, setPosts] = useState<PostWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentTag) return;

    let active = true;

    async function loadPostsByTag(tagParam: string) {
      try {
        const query = resolveTagQuery(tagParam);
        const res = await fetch(`/api/posts/tags?${query}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Gagal mengambil post tag: ${res.status}`);
        }

        const data: PostWithMetrics[] = await res.json();
        if (!active) return;
        setPosts(Array.isArray(data) ? data : []);
        setError(null);
      } catch (fetchError) {
        console.error(fetchError);
        if (!active) return;
        setError("Gagal memuat post berdasarkan tag.");
        setPosts([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPostsByTag(currentTag);

    return () => {
      active = false;
    };
  }, [currentTag]);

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
