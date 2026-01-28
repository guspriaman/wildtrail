"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CategoryPostList from "@/src/components/post/CategoryPostList";

export default function TagPage() {
  const { tag } = useParams(); // isi: "13-acara-bulan-ini"

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadPostsByTag(tag) {
    if (!tag) return;

    try {
      /**
       * support:
       * /tags/13
       * /tags/acara-bulan-ini
       * /tags/13-acara-bulan-ini
       */
      let query = "";

      if (/^\d+-/.test(tag)) {
        // 13-acara-bulan-ini → id = 13
        query = `id=${tag.split("-")[0]}`;
      } else if (/^\d+$/.test(tag)) {
        query = `id=${tag}`;
      } else {
        query = `slug=${tag}`;
      }

      const res = await fetch(`/api/posts/tags?${query}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Gagal mengambil post tag: ${res.status}`);
      }

      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat post berdasarkan tag.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPostsByTag(tag);
  }, [tag]);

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
