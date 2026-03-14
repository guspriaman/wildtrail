"use client";

import { useEffect, useState } from "react";
import CategoryPostList from "@/src/components/post/CategoryPostList";
import type { PostWithMetrics } from "@/src/types/content";

export default function TagIndexPage() {
  const [posts, setPosts] = useState<PostWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts/published", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: PostWithMetrics[]) =>
        setPosts(Array.isArray(data) ? data : [])
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading posts...</p>;
  }

  return (
    <main style={{ padding: "40px 0" }}>
      <CategoryPostList posts={posts} />
    </main>
  );
}
