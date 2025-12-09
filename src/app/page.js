// "use client";

// import { useEffect, useState } from "react";
// import Header from "@/src/components/header/Header";
// import Hero from "@/src/components/hero/Hero";
// import Footer from "@/src/components/footer/Footer";
// import About from "@/src/components/about/About";
// import PostList from "../components/post/PostList";
// import TagsList from "../components/Tags/TagsList";
// import PostByTag from "../components/post/PostByTag";
// import PostsUpdates from "../components/post/PostsUpdates";
// import HomePage from "../components/homepage/HomePage";

// export default function Home() {

//   return (
//     <>
//       <Header />
//       <HomePage />
//       <UpdatesWithSidebar/>
//       <PostList />

//       <PostByTag />
//       <PostsUpdates />
//       {/* <About /> */}
//       <TagsList />
//       <Footer />
//     </>
//   );
// }
// "use client";





"use client";

import { useEffect, useState } from "react";
import Header from "@/src/components/header/Header";
import Footer from "@/src/components/footer/Footer";
import UpdatesWithSidebar from "../components/layouts/UpdatesWithSidebar";

import HomePage from "../components/homepage/HomePage";
import PostList from "../components/post/PostList";
import PostByTag from "../components/post/PostByTag";
import PostsUpdates from "../components/post/PostsUpdates";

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

      {/* kirim data hasil fetch */}
      <HomePage posts={posts} />
      <UpdatesWithSidebar />
      <PostList posts={posts} categories={categories} />
      <PostByTag posts={posts} tags={tags} />
      <PostsUpdates posts={posts} />

      <Footer />
    </>
  );
}
