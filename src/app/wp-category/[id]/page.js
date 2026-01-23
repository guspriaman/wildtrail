// "use client";

// import { useEffect, useState } from "react";
// import { useParams } from "next/navigation";

// export default function CategoryDetailPage() {
//   const { id } = useParams();

//   const [category, setCategory] = useState(null);
//   const [posts, setPosts] = useState([]);
//   const [guides, setGuides] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const [pagePosts, setPagePosts] = useState(1);
//   const [pageGuides, setPageGuides] = useState(1);

//   const [postsDone, setPostsDone] = useState(false);
//   const [guidesDone, setGuidesDone] = useState(false);

//   const perPage = 12;

//   /** LOAD CATEGORY */
//   async function loadCategory() {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/categories/${id}`
//       );
//       if (!res.ok) return;
//       setCategory(await res.json());
//     } catch (err) {
//       console.error("Error loading category", err);
//     }
//   }

//   /** LOAD POSTS PER PAGE */
//   async function loadPosts(p = 1) {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/posts?categories=${id}&_embed&per_page=${perPage}&page=${p}`
//       );
//       if (res.status === 400) {
//         setPostsDone(true);
//         return;
//       }
//       const data = await res.json();
//       if (data.length < perPage) setPostsDone(true);
//       setPosts((prev) => [...prev, ...data]);
//     } catch (err) {
//       console.error("Error loading posts", err);
//     }
//   }

//   /** LOAD TRAVEL GUIDES PER PAGE */
//   async function loadGuides(p = 1) {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/travel-guide?categories=${id}&_embed&per_page=${perPage}&page=${p}`
//       );
//       if (res.status === 400) {
//         setGuidesDone(true);
//         return;
//       }
//       const data = await res.json();
//       if (data.length < perPage) setGuidesDone(true);
//       setGuides((prev) => [...prev, ...data]);
//     } catch (err) {
//       console.error("Error loading guides", err);
//     }
//   }

//   /** FIRST LOAD */
//   useEffect(() => {
//     setLoading(true);
//     setPosts([]);
//     setGuides([]);
//     setPagePosts(1);
//     setPageGuides(1);
//     setPostsDone(false);
//     setGuidesDone(false);

//     Promise.all([loadCategory(), loadPosts(1), loadGuides(1)]).finally(() =>
//       setLoading(false)
//     );
//   }, [id]);

//   const loadMorePosts = () => {
//     const next = pagePosts + 1;
//     setPagePosts(next);
//     loadPosts(next);
//   };

//   const loadMoreGuides = () => {
//     const next = pageGuides + 1;
//     setPageGuides(next);
//     loadGuides(next);
//   };

//   if (loading || !category) return <p>Loading...</p>;

//   /** GET FIRST CATEGORY NAME */
//   const getPrimaryCategory = (item) => {
//     const categories = item._embedded?.["wp:term"]
//       ?.flatMap((t) => t.filter((c) => c.taxonomy === "category")) || [];
//     return categories[0]?.name || "";
//   };

//   /** IMAGE WRAPPER 4:3 */
//   const ImageWrapper = ({ src, alt }) => (
//     <div
//       style={{
//         width: "100%",
//         position: "relative",
//         paddingTop: "75%", // 4:3 ratio
//         overflow: "hidden",
//         borderRadius: "10px",
//       }}
//     >
//       <img
//         src={src}
//         alt={alt}
//         style={{
//           position: "absolute",
//           top: 0,
//           left: 0,
//           width: "100%",
//           height: "100%",
//           objectFit: "cover",
//         }}
//       />
//     </div>
//   );

//   return (
//     <>
//     <div style={{ padding: "20px", maxWidth: "1300px", margin: "0 auto" }}>
//       <h1 dangerouslySetInnerHTML={{ __html: category.name }} />

//       {category.description && (
//         <p dangerouslySetInnerHTML={{ __html: category.description }} />
//       )}

//       {/* POSTS */}
//       <h2 style={{ marginTop: "40px" }}>Posts in this category</h2>
//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(2, 1fr)",
//           gap: "20px",
//         }}
//       >
//         {posts.map((post) => {
//           const img =
//             post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
//           const primaryCat = getPrimaryCategory(post);

//           return (
//             <article
//               key={post.id}
//               style={{
//                 border: "1px solid #ddd",
//                 padding: "15px",
//                 borderRadius: "10px",
//               }}
//             >
//               {img && <ImageWrapper src={img} alt={post.title.rendered} />}

//               {primaryCat && (
//                 <p style={{ fontSize: "12px", color: "#888", marginBottom: "4px" }}>
//                   {primaryCat}
//                 </p>
//               )}

//               <h3
//                 dangerouslySetInnerHTML={{ __html: post.title.rendered }}
//                 style={{ marginTop: "4px" }}
//               />

//               {post.excerpt?.rendered && (
//                 <p
//                   dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
//                   style={{ fontSize: "14px", marginTop: "6px" }}
//                 />
//               )}

//               <a
//                 href={post.link}
//                 target="_blank"
//                 rel="noreferrer"
//                 style={{
//                   display: "inline-block",
//                   marginTop: "10px",
//                   padding: "10px 15px",
//                   backgroundColor: "#50c5b6",
//                   color: "#fff",
//                   borderRadius: "5px",
//                 }}
//               >
//                 Read More
//               </a>
//             </article>
//           );
//         })}
//       </div>

//       {!postsDone && (
//         <div style={{ marginTop: "25px", textAlign: "center" }}>
//           <button
//             onClick={loadMorePosts}
//             style={{
//               padding: "12px 20px",
//               background: "#50c5b6",
//               color: "white",
//               borderRadius: "8px",
//               border: "none",
//               cursor: "pointer",
//             }}
//           >
//             Load More Posts
//           </button>
//         </div>
//       )}

//       {/* TRAVEL GUIDES */}
//       {guides.length > 0 && (
//         <>
//           <h2 style={{ marginTop: "40px" }}>Travel Guides in this category</h2>
//           <div
//             style={{
//               display: "grid",
//               gridTemplateColumns: "repeat(2, 1fr)",
//               gap: "20px",
//             }}
//           >
//             {guides.map((guide) => {
//               const img =
//                 guide?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
//               const primaryCat = getPrimaryCategory(guide);

//               return (
//                 <article
//                   key={guide.id}
//                   style={{
//                     border: "1px solid #ddd",
//                     padding: "15px",
//                     borderRadius: "10px",
//                   }}
//                 >
//                   {img && <ImageWrapper src={img} alt={guide.title.rendered} />}

//                   {primaryCat && (
//                     <p style={{ fontSize: "12px", color: "#888", marginBottom: "4px" }}>
//                       {primaryCat}
//                     </p>
//                   )}

//                   <h3
//                     dangerouslySetInnerHTML={{ __html: guide.title.rendered }}
//                     style={{ marginTop: "4px" }}
//                   />

//                   {guide.excerpt?.rendered && (
//                     <p
//                       dangerouslySetInnerHTML={{ __html: guide.excerpt.rendered }}
//                       style={{ fontSize: "14px", marginTop: "6px" }}
//                     />
//                   )}

//                   <a
//                     href={guide.link}
//                     target="_blank"
//                     rel="noreferrer"
//                     style={{
//                       display: "inline-block",
//                       marginTop: "10px",
//                       padding: "10px 15px",
//                       backgroundColor: "#50c5b6",
//                       color: "#fff",
//                       borderRadius: "5px",
//                     }}
//                   >
//                     Read More
//                   </a>
//                 </article>
//               );
//             })}
//           </div>

//           {!guidesDone && (
//             <div style={{ marginTop: "25px", textAlign: "center" }}>
//               <button
//                 onClick={loadMoreGuides}
//                 style={{
//                   padding: "12px 20px",
//                   background: "#50c5b6",
//                   color: "white",
//                   borderRadius: "8px",
//                   border: "none",
//                   cursor: "pointer",
//                 }}
//               >
//                 Load More Guides
//               </button>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//     </>

//   );
// }
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CategoryContent from "@/src/components/category/CategoryContent";

const CACHE_EXPIRATION = 1000 * 60 * 5; // 5 menit

export default function CategoryDetailPage() {
  const { id } = useParams();

  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  const [pagePosts, setPagePosts] = useState(1);
  const [pageGuides, setPageGuides] = useState(1);

  const [postsDone, setPostsDone] = useState(false);
  const [guidesDone, setGuidesDone] = useState(false);

  const perPage = 12;

  /** CACHE HELPER */
  const getCache = (key) => {
    try {
      const cache = JSON.parse(localStorage.getItem(key));
      if (!cache) return null;
      if (Date.now() - cache.timestamp > CACHE_EXPIRATION) return null; // expired
      return cache.data;
    } catch (err) {
      return null;
    }
  };

  const setCache = (key, data) => {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  };

  /** LOAD CATEGORY */
  async function loadCategory() {
    const cacheKey = `category-${id}`;
    const cached = getCache(cacheKey);
    if (cached) {
      setCategory(cached);
      return;
    }

    try {
      const res = await fetch(`https://backend.destinasian.co.id/wp-json/wp/v2/categories/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setCategory(data);
      setCache(cacheKey, data);
    } catch (err) {
      console.error("Error loading category", err);
    }
  }

  /** LOAD POSTS */
  async function loadPosts(p = 1) {
    const cacheKey = `posts-${id}-page-${p}`;
    const cached = getCache(cacheKey);
    if (cached) {
      setPosts((prev) => [...prev, ...cached]);
      if (cached.length < perPage) setPostsDone(true);
      return;
    }

    try {
      const res = await fetch(`https://backend.destinasian.co.id/wp-json/wp/v2/posts?categories=${id}&_embed&per_page=${perPage}&page=${p}`);
      if (res.status === 400) { setPostsDone(true); return; }
      const data = await res.json();
      setPosts((prev) => [...prev, ...data]);
      if (data.length < perPage) setPostsDone(true);
      setCache(cacheKey, data);
    } catch (err) {
      console.error("Error loading posts", err);
    }
  }

  /** LOAD GUIDES */
  async function loadGuides(p = 1) {
    const cacheKey = `guides-${id}-page-${p}`;
    const cached = getCache(cacheKey);
    if (cached) {
      setGuides((prev) => [...prev, ...cached]);
      if (cached.length < perPage) setGuidesDone(true);
      return;
    }

    try {
      const res = await fetch(`https://backend.destinasian.co.id/wp-json/wp/v2/travel-guide?categories=${id}&_embed&per_page=${perPage}&page=${p}`);
      if (res.status === 400) { setGuidesDone(true); return; }
      const data = await res.json();
      setGuides((prev) => [...prev, ...data]);
      if (data.length < perPage) setGuidesDone(true);
      setCache(cacheKey, data);
    } catch (err) {
      console.error("Error loading guides", err);
    }
  }

  /** FIRST LOAD */
  useEffect(() => {
    setLoading(true);
    setPosts([]);
    setGuides([]);
    setPagePosts(1);
    setPageGuides(1);
    setPostsDone(false);
    setGuidesDone(false);
    Promise.all([loadCategory(), loadPosts(1), loadGuides(1)]).finally(() => setLoading(false));
  }, [id]);

  const loadMorePosts = () => { const next = pagePosts + 1; setPagePosts(next); loadPosts(next); };
  const loadMoreGuides = () => { const next = pageGuides + 1; setPageGuides(next); loadGuides(next); };

  if (loading || !category) return <p>Loading...</p>;

  return (
    <CategoryContent
      category={category}
      posts={posts}
      guides={guides}
      postsDone={postsDone}
      guidesDone={guidesDone}
      loadMorePosts={loadMorePosts}
      loadMoreGuides={loadMoreGuides}
    />
  );
}


// "use client";

// import { useEffect, useState } from "react";
// import { useParams } from "next/navigation";

// export default function CategoryDetailPage() {
//   const { id } = useParams();

//   const [category, setCategory] = useState(null);

//   const [posts, setPosts] = useState([]);
//   const [guides, setGuides] = useState([]);

//   const [loading, setLoading] = useState(true);

//   const [pagePosts, setPagePosts] = useState(1);
//   const [pageGuides, setPageGuides] = useState(1);

//   const [postsDone, setPostsDone] = useState(false);
//   const [guidesDone, setGuidesDone] = useState(false);

//   const perPage = 12;

//   /** LOAD CATEGORY */
//   async function loadCategory() {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/categories/${id}`
//       );
//       if (!res.ok) return;

//       setCategory(await res.json());
//     } catch (err) {
//       console.error("Error loading category", err);
//     }
//   }

//   /** LOAD POSTS PER PAGE */
//   async function loadPosts(p = 1) {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/posts?categories=${id}&_embed&per_page=${perPage}&page=${p}`
//       );

//       if (res.status === 400) {
//         setPostsDone(true);
//         return;
//       }

//       const data = await res.json();

//       if (data.length < perPage) setPostsDone(true);

//       setPosts((prev) => [...prev, ...data]);
//     } catch (err) {
//       console.error("Error loading posts", err);
//     }
//   }

//   /** LOAD TRAVEL GUIDES PER PAGE */
//   async function loadGuides(p = 1) {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/travel-guide?categories=${id}&_embed&per_page=${perPage}&page=${p}`
//       );

//       if (res.status === 400) {
//         setGuidesDone(true);
//         return;
//       }

//       const data = await res.json();

//       if (data.length < perPage) setGuidesDone(true);

//       setGuides((prev) => [...prev, ...data]);
//     } catch (err) {
//       console.error("Error loading guides", err);
//     }
//   }

//   /** FIRST LOAD */
//   useEffect(() => {
//     setLoading(true);

//     setPosts([]);
//     setGuides([]);
//     setPagePosts(1);
//     setPageGuides(1);
//     setPostsDone(false);
//     setGuidesDone(false);

//     Promise.all([loadCategory(), loadPosts(1), loadGuides(1)]).finally(() =>
//       setLoading(false)
//     );
//   }, [id]);

//   /** LOAD MORE BUTTON HANDLERS */
//   const loadMorePosts = () => {
//     const next = pagePosts + 1;
//     setPagePosts(next);
//     loadPosts(next);
//   };

//   const loadMoreGuides = () => {
//     const next = pageGuides + 1;
//     setPageGuides(next);
//     loadGuides(next);
//   };

//   if (loading || !category) return <p>Loading...</p>;

//   /** FUNCTION TO GET CATEGORY NAMES FROM IDs */
//   const getCategoryNames = (catIds, embedded) => {
//     if (!embedded?.categories) return [];
//     return embedded.categories
//       .filter((c) => catIds.includes(c.id))
//       .map((c) => c.name);
//   };

//   return (
//     <div style={{ padding: "20px", maxWidth: "1300px", margin: "0 auto" }}>
//       <h1 dangerouslySetInnerHTML={{ __html: category.name }} />

//       {category.description && (
//         <p dangerouslySetInnerHTML={{ __html: category.description }} />
//       )}

//       {/* ========== POSTS ========== */}
//       <h2 style={{ marginTop: "40px" }}>Posts in this category</h2>

//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(4, 1fr)",
//           gap: "20px",
//         }}
//       >
//         {posts.map((post) => {
//           const img =
//             post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

//           // Ambil nama category
//           const catNames =
//             post._embedded?.["wp:term"]?.flatMap((t) =>
//               t.filter((c) => c.taxonomy === "category")
//             ).map((c) => c.name) || [];

//           return (
//             <article
//               key={post.id}
//               style={{
//                 border: "1px solid #ddd",
//                 padding: "15px",
//                 borderRadius: "10px",
//               }}
//             >
//               {img && (
//                 <img
//                   src={img}
//                   alt=""
//                   style={{
//                     width: "100%",
//                     height: "180px",
//                     objectFit: "cover",
//                     borderRadius: "10px",
//                   }}
//                 />
//               )}

//               {/* Categories */}
//               {catNames.length > 0 && (
//                 <p style={{ fontSize: "12px", color: "#888", marginBottom: "4px" }}>
//                   {catNames.join(", ")}
//                 </p>
//               )}

//               <h3
//                 dangerouslySetInnerHTML={{ __html: post.title.rendered }}
//                 style={{ marginTop: "4px" }}
//               />

//               {/* Excerpt */}
//               {post.excerpt?.rendered && (
//                 <p
//                   dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
//                   style={{ fontSize: "14px", marginTop: "6px" }}
//                 />
//               )}

//               <a
//                 href={post.link}
//                 target="_blank"
//                 rel="noreferrer"
//                 style={{
//                   display: "inline-block",
//                   marginTop: "10px",
//                   padding: "10px 15px",
//                   backgroundColor: "#50c5b6",
//                   color: "#fff",
//                   borderRadius: "5px",
//                 }}
//               >
//                 Read More
//               </a>
//             </article>
//           );
//         })}
//       </div>

//       {!postsDone && (
//         <div style={{ marginTop: "25px", textAlign: "center" }}>
//           <button
//             onClick={loadMorePosts}
//             style={{
//               padding: "12px 20px",
//               background: "#50c5b6",
//               color: "white",
//               borderRadius: "8px",
//             }}
//           >
//             Load More Posts
//           </button>
//         </div>
//       )}

//       {/* ========== TRAVEL GUIDES ========== */}
//       {guides.length > 0 && (
//         <>
//           <h2 style={{ marginTop: "40px" }}>Travel Guides in this category</h2>

//           <div
//             style={{
//               display: "grid",
//               gridTemplateColumns: "repeat(4, 1fr)",
//               gap: "20px",
//             }}
//           >
//             {guides.map((guide) => {
//               const img =
//                 guide?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

//               // Ambil nama category
//               const catNames =
//                 guide._embedded?.["wp:term"]?.flatMap((t) =>
//                   t.filter((c) => c.taxonomy === "category")
//                 ).map((c) => c.name) || [];

//               return (
//                 <article
//                   key={guide.id}
//                   style={{
//                     border: "1px solid #ddd",
//                     padding: "15px",
//                     borderRadius: "10px",
//                   }}
//                 >
//                   {img && (
//                     <img
//                       src={img}
//                       alt=""
//                       style={{
//                         width: "100%",
//                         height: "180px",
//                         objectFit: "cover",
//                         borderRadius: "10px",
//                       }}
//                     />
//                   )}

//                   {/* Categories */}
//                   {catNames.length > 0 && (
//                     <p
//                       style={{ fontSize: "12px", color: "#888", marginBottom: "4px" }}
//                     >
//                       {catNames.join(", ")}
//                     </p>
//                   )}

//                   <h3
//                     dangerouslySetInnerHTML={{ __html: guide.title.rendered }}
//                     style={{ marginTop: "4px" }}
//                   />

//                   {/* Excerpt */}
//                   {guide.excerpt?.rendered && (
//                     <p
//                       dangerouslySetInnerHTML={{ __html: guide.excerpt.rendered }}
//                       style={{ fontSize: "14px", marginTop: "6px" }}
//                     />
//                   )}

//                   <a
//                     href={guide.link}
//                     target="_blank"
//                     rel="noreferrer"
//                     style={{
//                       display: "inline-block",
//                       marginTop: "10px",
//                       padding: "10px 15px",
//                       backgroundColor: "#50c5b6",
//                       color: "#fff",
//                       borderRadius: "5px",
//                     }}
//                   >
//                     Read More
//                   </a>
//                 </article>
//               );
//             })}
//           </div>

//           {!guidesDone && (
//             <div style={{ marginTop: "25px", textAlign: "center" }}>
//               <button
//                 onClick={loadMoreGuides}
//                 style={{
//                   padding: "12px 20px",
//                   background: "#50c5b6",
//                   color: "white",
//                   borderRadius: "8px",
//                 }}
//               >
//                 Load More Guides
//               </button>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }
