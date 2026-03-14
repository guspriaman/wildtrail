"use client";

import { useEffect, useState } from "react";
import Header from "@/src/components/header/Header";
import Footer from "@/src/components/footer/Footer";
import UpdatesWithSidebar from "../components/layouts/UpdatesWithSidebar";
import PostCardTags from "../components/post/PostCardTags";
import ComponentHomepages from "@/src/components/homepages/ComponentHomepages";
import StoriesReels from "../components/StoriesReels/StoriesReels";
import PostCardListV2 from "../components/post/PostCardListV2";
import type { Category, PostWithTagSummary, Tag } from "@/src/types/content";
import type { TagsListResponse } from "@/src/types/api";

export default function Home() {
  const [posts, setPosts] = useState<PostWithTagSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      try {
        setLoading(true);

        const [postsRes, catRes, tagRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/categories"),
          fetch("/api/tags"),
        ]);

        const [postsData, catData, tagData]: [
          PostWithTagSummary[],
          Category[],
          TagsListResponse
        ] = await Promise.all([
          postsRes.json(),
          catRes.json(),
          tagRes.json(),
        ]);

        if (!active) return;
        setPosts(Array.isArray(postsData) ? postsData : []);
        setCategories(Array.isArray(catData) ? catData : []);
        setTags(Array.isArray(tagData?.data) ? tagData.data : []);
      } catch (error) {
        console.error("Gagal load data:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadAll();

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p style={{ padding: 50 }}>Memuat...</p>;

  return (
    <>
      <Header />
      <ComponentHomepages />
      <StoriesReels />
      <UpdatesWithSidebar />
      <PostCardListV2 posts={posts} categories={categories} />
      <PostCardTags posts={posts} tags={tags} />
      <Footer />
    </>
  );
}
