"use client";

import { useEffect, useState } from "react";
import Hero from "@/src/components/hero/Hero";
import PostCardList from "@/src/components/post/PostCardList";
import UpdatesWithSidebar from "@/src/components/layouts/UpdatesWithSidebar";

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadPosts() {
    try {
      const res = await fetch("/api/posts/published");
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading posts...</p>;
  }

  return (
    <>
      <Hero />
      <PostCardList posts={posts} />
      <UpdatesWithSidebar />
    </>
  );
}
