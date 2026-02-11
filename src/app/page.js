"use client";

import { useEffect, useState } from "react";
import Header from "@/src/components/header/Header";
import Footer from "@/src/components/footer/Footer";
import UpdatesWithSidebar from "../components/layouts/UpdatesWithSidebar";
import PostCardTags from "../components/post/PostCardTags";
import ComponentHomepages from "@/src/components/homepages/ComponentHomepages";
import StoriesReels from "../components/StoriesReels/StoriesReels";
import PostCardListV2 from "../components/post/PostCardListV2";
export default function Home() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    try {
      setLoading(true);

      const [postsRes, catRes, tagRes] = await Promise.all([
        fetch("/api/posts"),
        fetch("/api/categories"),
        fetch("/api/tags"),
      ]);

      const postsData = await postsRes.json();
      const catData = await catRes.json();
      const tagData = await tagRes.json();

      setPosts(Array.isArray(postsData) ? postsData : []);
      setCategories(Array.isArray(catData) ? catData : []);
      setTags(Array.isArray(tagData?.data) ? tagData.data : []);
    } catch (e) {
      console.error("Gagal load data:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  if (loading) return <p style={{ padding: 50 }}>Memuat...</p>;

  return (
    <>
      <Header />
      <ComponentHomepages />
      <StoriesReels/>
      <UpdatesWithSidebar />
      <PostCardListV2 posts={posts} categories={categories} />

      <PostCardTags posts={posts} tags={tags} />
      <Footer />
    </>
  );
}
