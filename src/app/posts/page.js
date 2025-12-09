// "use client";

// import { useEffect, useState } from "react";
// import PostCard from "../../components/post/PostCard";

// export default function PostsIndex() {
//   const [posts, setPosts] = useState([]);

//   async function loadPosts() {
//     try {
//       const res = await fetch("/api/posts");
//       const data = await res.json();
//       setPosts(Array.isArray(data) ? data : []);
//     } catch (err) {
//       console.error("Gagal load posts:", err);
//       setPosts([]);
//     }
//   }

//   useEffect(() => {
//     loadPosts();
//   }, []);

//   return (
//     <div className="posts-wrapper">
//       <h1 className="posts-title">Semua Post</h1>

//       {posts.length === 0 && (
//         <p className="posts-empty">Tidak ada post tersedia.</p>
//       )}

//       <div className="posts-grid">
//         {posts.map((post) => (
//           <PostCard key={post.id} data={post} />
//         ))}
//       </div>
//     </div>
//   );
// }

// "use client";

// import Hero from "@/src/components/hero/Hero";
// import PostCardList from "@/src/components/post/PostCardList";


// export default function Home() {
//   return (
//     <>
//       <Hero />
//       <PostCardList />
//     </>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import Hero from "@/src/components/hero/Hero";
import PostCardList from "@/src/components/post/PostCardList";

export default function Posts() {
  const [posts, setPosts] = useState([]);

  async function loadPosts() {
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();

      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setPosts([]);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <>
      <Hero />
      <PostCardList posts={posts} />
    </>
  );
}
