"use client";

import Header from "@/src/components/header/Header";
import Hero from "@/src/components/hero/Hero";
import Footer from "@/src/components/footer/Footer";
import About from "@/src/components/about/About";
import PostList from "../components/post/PostList";
import TagsList from "../components/Tags/TagsList";
import PostByTag from "../components/post/PostByTag";
import PostsUpdates from "../components/post/PostsUpdates";
import UpdatesWithSidebar from "../components/layouts/UpdatesWithSidebar";


export default function Home() {
  return (
    <>
      <Header />
      <Hero />
      <UpdatesWithSidebar />
      <PostList />
      
      <PostByTag />
      <PostsUpdates />
      {/* <About /> */}
      <TagsList />
      <Footer />
    </>
  );
}
