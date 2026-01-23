// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";

// // Komponen utama menampilkan category 'updates' beserta kontennya
// export default function WPCategoriesUpdates() {
//   const [category, setCategory] = useState(null);
//   const [posts, setPosts] = useState([]);
//   const [guides, setGuides] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const perPage = 8; // tampilkan hanya 8 data saja

//   // ==== Cache Settings ====
//   const CACHE_KEY = "wp_updates_category_cache";
//   const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

//   function saveCache(payload) {
//     localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
//   }

//   function loadCache() {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;

//     const cache = JSON.parse(raw);
//     if (Date.now() - cache.timestamp > CACHE_DURATION) return null;

//     return cache;
//   }

//   /** Ambil category */
//   async function fetchCategory() {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/categories?slug=updates&_embed`,
//         { cache: "no-store" }
//       );
//       if (!res.ok) return null;
//       const data = await res.json();
//       return data[0]; // selalu 1 category
//     } catch (err) {
//       console.error("Error loading category", err);
//       return null;
//     }
//   }

//   /** Ambil posts */
//   async function fetchPosts(catId) {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/posts?categories=${catId}&_embed&per_page=${perPage}`,
//         { cache: "no-store" }
//       );
//       if (!res.ok) return [];
//       const data = await res.json();
//       return data;
//     } catch (err) {
//       console.error("Error loading posts", err);
//       return [];
//     }
//   }

//   /** Ambil guides */
//   async function fetchGuides(catId) {
//     try {
//       const res = await fetch(
//         `https://backend.destinasian.co.id/wp-json/wp/v2/travel-guide?categories=${catId}&_embed&per_page=${perPage}`,
//         { cache: "no-store" }
//       );
//       if (!res.ok) return [];
//       const data = await res.json();
//       return data;
//     } catch (err) {
//       console.error("Error loading guides", err);
//       return [];
//     }
//   }

//   // useEffect load cache / fetch fresh
//   useEffect(() => {
//     const cache = loadCache();

//     if (cache) {
//       // tampilkan data cache dulu (cepat)
//       setCategory(cache.category);
//       setPosts(cache.posts);
//       setGuides(cache.guides);
//       setLoading(false);

//       // fetch fresh untuk update terbaru (cache-and-network)
//       (async () => {
//         const freshCategory = await fetchCategory();
//         if (!freshCategory) return;

//         const [freshPosts, freshGuides] = await Promise.all([
//           fetchPosts(freshCategory.id),
//           fetchGuides(freshCategory.id),
//         ]);

//         setCategory(freshCategory);
//         setPosts(freshPosts);
//         setGuides(freshGuides);

//         saveCache({
//           timestamp: Date.now(),
//           category: freshCategory,
//           posts: freshPosts,
//           guides: freshGuides,
//         });
//       })();
//     } else {
//       // tidak ada cache, fetch langsung
//       (async () => {
//         setLoading(true);
//         const freshCategory = await fetchCategory();
//         if (!freshCategory) return;

//         const [freshPosts, freshGuides] = await Promise.all([
//           fetchPosts(freshCategory.id),
//           fetchGuides(freshCategory.id),
//         ]);

//         setCategory(freshCategory);
//         setPosts(freshPosts);
//         setGuides(freshGuides);

//         saveCache({
//           timestamp: Date.now(),
//           category: freshCategory,
//           posts: freshPosts,
//           guides: freshGuides,
//         });

//         setLoading(false);
//       })();
//     }
//   }, []);

//   const ImageWrapper = ({ src, alt }) => (
//     <div
//       style={{
//         width: "100%",
//         position: "relative",
//         paddingTop: "75%",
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

//   const getPrimaryCategory = (item) => {
//     const categories =
//       item._embedded?.["wp:term"]?.flatMap((t) =>
//         t.filter((c) => c.taxonomy === "category")
//       ) || [];
//     return categories[0]?.name || "";
//   };

//   const gridStyle = {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
//     gap: "20px",
//   };

//   if (loading || !category) return <p>Loading...</p>;

//   return (
//     <div style={{ padding: "20px", maxWidth: "1300px", margin: "0 auto" }}>
//       <h1 dangerouslySetInnerHTML={{ __html: category.name }} />
//       {category.description && (
//         <p dangerouslySetInnerHTML={{ __html: category.description }} />
//       )}

//       {/* POSTS */}
//       {posts.length > 0 && (
//         <>
//           <h2 style={{ marginTop: "40px" }}>Posts</h2>
//           <div style={gridStyle}>
//             {posts.map((post) => {
//               const img =
//                 post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
//               const primaryCat = getPrimaryCategory(post);

//               return (
//                 <article
//                   key={post.id}
//                   style={{
//                     border: "1px solid #ddd",
//                     padding: "15px",
//                     borderRadius: "10px",
//                   }}
//                 >
//                   {img && <ImageWrapper src={img} alt={post.title.rendered} />}
//                   {primaryCat && (
//                     <p
//                       style={{
//                         fontSize: "12px",
//                         color: "#888",
//                         marginBottom: "4px",
//                       }}
//                     >
//                       {primaryCat}
//                     </p>
//                   )}
//                   <h3
//                     dangerouslySetInnerHTML={{ __html: post.title.rendered }}
//                     style={{ marginTop: "4px" }}
//                   />
//                   {post.excerpt?.rendered && (
//                     <p
//                       dangerouslySetInnerHTML={{
//                         __html: post.excerpt.rendered,
//                       }}
//                       style={{ fontSize: "14px", marginTop: "6px" }}
//                     />
//                   )}
//                   <Link
//                     href={post.link}
//                     target="_blank"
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
//                   </Link>
//                 </article>
//               );
//             })}
//           </div>
//         </>
//       )}

//       {/* GUIDES */}
//       {guides.length > 0 && (
//         <>
//           <h2 style={{ marginTop: "40px" }}>Travel Guides</h2>
//           <div style={gridStyle}>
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
//                     <p
//                       style={{
//                         fontSize: "12px",
//                         color: "#888",
//                         marginBottom: "4px",
//                       }}
//                     >
//                       {primaryCat}
//                     </p>
//                   )}
//                   <h3
//                     dangerouslySetInnerHTML={{ __html: guide.title.rendered }}
//                     style={{ marginTop: "4px" }}
//                   />
//                   {guide.excerpt?.rendered && (
//                     <p
//                       dangerouslySetInnerHTML={{
//                         __html: guide.excerpt.rendered,
//                       }}
//                       style={{ fontSize: "14px", marginTop: "6px" }}
//                     />
//                   )}
//                   <Link
//                     href={guide.link}
//                     target="_blank"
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
//                   </Link>
//                 </article>
//               );
//             })}
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function WPCategoriesUpdates() {
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const perPage = 8; // tampilkan hanya 8 data saja

  // ==== Cache Settings ====
  const CACHE_KEY = "wp_updates_category_cache";
  const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

  function saveCache(payload) {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  }

  function loadCache() {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw);
    if (Date.now() - cache.timestamp > CACHE_DURATION) return null;

    return cache;
  }

  /** Ambil category */
  async function fetchCategory() {
    try {
      const res = await fetch(
        `https://backend.destinasian.co.id/wp-json/wp/v2/categories?slug=updates&_embed`,
        { cache: "no-store" }
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data[0]; // selalu 1 category
    } catch (err) {
      console.error("Error loading category", err);
      return null;
    }
  }

  /** Ambil posts */
  async function fetchPosts(catId) {
    try {
      const res = await fetch(
        `https://backend.destinasian.co.id/wp-json/wp/v2/posts?categories=${catId}&_embed&per_page=${perPage}`,
        { cache: "no-store" }
      );
      if (!res.ok) return [];
      const data = await res.json();
      return data;
    } catch (err) {
      console.error("Error loading posts", err);
      return [];
    }
  }

  // useEffect load cache / fetch fresh
  useEffect(() => {
    const cache = loadCache();

    if (cache) {
      // tampilkan data cache dulu (cepat)
      setCategory(cache.category);
      setPosts(cache.posts);
      setLoading(false);

      // fetch fresh untuk update terbaru (cache-and-network)
      (async () => {
        const freshCategory = await fetchCategory();
        if (!freshCategory) return;

        const freshPosts = await fetchPosts(freshCategory.id);

        setCategory(freshCategory);
        setPosts(freshPosts);

        saveCache({
          timestamp: Date.now(),
          category: freshCategory,
          posts: freshPosts,
        });
      })();
    } else {
      // tidak ada cache, fetch langsung
      (async () => {
        setLoading(true);
        const freshCategory = await fetchCategory();
        if (!freshCategory) return;

        const freshPosts = await fetchPosts(freshCategory.id);

        setCategory(freshCategory);
        setPosts(freshPosts);

        saveCache({
          timestamp: Date.now(),
          category: freshCategory,
          posts: freshPosts,
        });

        setLoading(false);
      })();
    }
  }, []);

  const ImageWrapper = ({ src, alt }) => (
    <div
      style={{
        width: "100%",
        position: "relative",
        paddingTop: "75%", // 4:3 ratio
        overflow: "hidden",
        borderRadius: "10px",
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );

  const getPrimaryCategory = (item) => {
    const categories =
      item._embedded?.["wp:term"]?.flatMap((t) =>
        t.filter((c) => c.taxonomy === "category")
      ) || [];
    return categories[0]?.name || "";
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
  };

  if (loading || !category) return <p>Loading...</p>;

  return (
    <div style={{ padding: "20px", maxWidth: "1300px", margin: "0 auto" }}>
      <h1 dangerouslySetInnerHTML={{ __html: category.name }} />
      {category.description && (
        <p dangerouslySetInnerHTML={{ __html: category.description }} />
      )}

      {/* POSTS */}
      {posts.length > 0 && (
        <>
          <h2 style={{ marginTop: "40px" }}>Posts</h2>
          <div style={gridStyle}>
            {posts.map((post) => {
              const img =
                post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
              const primaryCat = getPrimaryCategory(post);

              return (
                <article
                  key={post.id}
                  style={{
                    border: "1px solid #ddd",
                    padding: "15px",
                    borderRadius: "10px",
                  }}
                >
                  {img && <ImageWrapper src={img} alt={post.title.rendered} />}
                  {primaryCat && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#888",
                        marginBottom: "4px",
                      }}
                    >
                      {primaryCat}
                    </p>
                  )}
                  <h3
                    dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                    style={{ marginTop: "4px" }}
                  />
                  {post.excerpt?.rendered && (
                    <p
                      dangerouslySetInnerHTML={{
                        __html: post.excerpt.rendered,
                      }}
                      style={{ fontSize: "14px", marginTop: "6px" }}
                    />
                  )}
                  <Link
                    href={post.link}
                    target="_blank"
                    style={{
                      display: "inline-block",
                      marginTop: "10px",
                      padding: "10px 15px",
                      backgroundColor: "#50c5b6",
                      color: "#fff",
                      borderRadius: "5px",
                    }}
                  >
                    Read More
                  </Link>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
