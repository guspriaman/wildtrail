"use client";

import { useEffect, useState } from "react";
import CategoryPostList from "@/src/components/post/CategoryPostList";
import { useParams } from "next/navigation"; // <-- pakai useParams

export default function CategoryPage() {
  const params = useParams(); // ambil params reactively
  const category = params?.category; // slug atau id

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadPostsByCategory(category) {
    if (!category) return;

    try {
      const isId = /^\d+$/.test(category);
      const res = await fetch(
        `/api/posts/category?${isId ? "id" : "slug"}=${category}`,
        { cache: "no-store" }
      );

      if (!res.ok) {
        throw new Error(`Gagal mengambil post kategori: ${res.status}`);
      }

      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat post kategori.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPostsByCategory(category);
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
