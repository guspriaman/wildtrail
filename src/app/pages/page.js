

"use client";

import Hero from "@/src/components/hero/Hero";
import WPPages from "@/src/components/WPPosts/WPPages";


export default function Pages() {
  return (
    <>
      <Hero />
      <WPPages />
    </>
  );
}


// "use client";

// import { useEffect, useState } from "react";
// import Hero from "@/src/components/hero/Hero";
// import PostCardList from "@/src/components/post/PostCardList";

// export default function Posts() {
//   const [posts, setPosts] = useState([]);

//   async function loadPosts() {
//     try {
//       const res = await fetch("/api/posts");
//       const data = await res.json();

//       setPosts(Array.isArray(data) ? data : []);
//     } catch (e) {
//       console.error(e);
//       setPosts([]);
//     }
//   }

//   useEffect(() => {
//     loadPosts();
//   }, []);

//   return (
//     <>
//       <Hero />
//       <PostCardList posts={posts} />
//     </>
//   );
// }
