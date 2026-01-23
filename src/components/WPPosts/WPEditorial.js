"use client";

import { useEffect, useState } from "react";

export default function WPEditorial() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const perPage = 12;

  // ==== CACHE SETTINGS ====
  const CACHE_KEY = "wp_editorial_cache";
  const CACHE_DURATION = 10 * 60 * 1000; // 10 menit

  // ==== DEDUPE ====
  function dedupe(arr) {
    const map = new Map();
    arr.forEach((item) => map.set(item.id, item));
    return [...map.values()];
  }

  // ==== SAVE CACHE ====
  function saveCache(posts, totalPages) {
    const payload = {
      timestamp: Date.now(),
      posts,
      totalPages,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  }

  // ==== LOAD CACHE ====
  function loadCache() {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw);

    if (Date.now() - cache.timestamp > CACHE_DURATION) {
      console.log("⏳ Cache editorial expired");
      return null;
    }

    console.log("⚡ Editorial loaded from cache");
    return cache;
  }

  // ==== LOAD FROM SERVER ====
  async function loadPage(p) {
    setLoading(true);

    try {
      const res = await fetch(
        `https://staging.destinasian.com/wp-json/wp/v2/editorial?_embed&per_page=${perPage}&page=${p}`,
        { cache: "no-store" }
      );

      if (!res.ok) return;

      const data = await res.json();
      const totalHeader = res.headers.get("X-WP-TotalPages");
      const nextTotal = totalHeader ? Number(totalHeader) : totalPages;

      const merged = dedupe([...posts, ...data]);

      setPosts(merged);
      setTotalPages(nextTotal);

      // Simpan cache
      saveCache(merged, nextTotal);
    } catch (err) {
      console.error("Error loading editorial", err);
    } finally {
      setLoading(false);
    }
  }

  // ==== CACHE-AND-NETWORK ====
  useEffect(() => {
    const cache = loadCache();

    if (cache) {
      setPosts(cache.posts);
      setTotalPages(cache.totalPages);
      setLoading(false);

      // fetch fresh
      loadPage(1);
    } else {
      loadPage(1);
    }
  }, []);

  // ==== PAGINATION ====
  const handleLoadMore = () => {
    if (page < totalPages) {
      const next = page + 1;
      setPage(next);
      loadPage(next);
    }
  };

  if (loading && posts.length === 0) return <p>Loading editorial...</p>;

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "1400px",
        margin: "0 auto",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>
        Editorial — Showing {posts.length} items
      </h2>

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
        }}
      >
        {posts.map((post) => {
          const featured =
            post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

          return (
            <article
              key={post.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "15px",
              }}
            >
              {featured && (
                <img
                  src={featured}
                  alt={post.title?.rendered}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
              )}

              <h3
                dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                style={{ marginTop: "10px" }}
              />

              <div
                dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                style={{ color: "#555" }}
              />

              <a
                href={post.link}
                target="_blank"
                rel="noreferrer"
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
              </a>
            </article>
          );
        })}
      </div>

      {/* LOAD MORE */}
      {page < totalPages && (
        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <button
            onClick={handleLoadMore}
            disabled={loading}
            style={{
              padding: "12px 20px",
              background: "#50c5b6",
              color: "#fff",
              borderRadius: "7px",
              fontSize: "16px",
            }}
          >
            {loading ? "Loading..." : "View More"}
          </button>
        </div>
      )}
    </div>
  );
}

// "use client";

// import { useEffect, useState, useRef } from "react";

// export default function WPEditorialFast() {
//   const [posts, setPosts] = useState([]);
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [loading, setLoading] = useState(true);

//   const controllerRef = useRef(null);

//   const PER_PAGE = 12;
//   const CACHE_KEY = "editorial_fast_cache";
//   const CACHE_TTL = 5 * 60 * 1000; // 5 menit

//   // ----- LOAD CACHE -----
//   const loadCache = () => {
//     try {
//       const raw = localStorage.getItem(CACHE_KEY);
//       if (!raw) return null;

//       const data = JSON.parse(raw);
//       if (Date.now() - data.timestamp > CACHE_TTL) return null;
//       return data;
//     } catch {
//       return null;
//     }
//   };

//   // ----- SAVE CACHE -----
//   const saveCache = (posts, totalPages) => {
//     localStorage.setItem(
//       CACHE_KEY,
//       JSON.stringify({
//         timestamp: Date.now(),
//         posts,
//         totalPages,
//       })
//     );
//   };

//   // ----- FETCH PAGE -----
//   async function loadPage(p) {
//     // Cancel previous fetch
//     if (controllerRef.current) controllerRef.current.abort();
//     controllerRef.current = new AbortController();

//     setLoading(true);

//     try {
//       const res = await fetch(
//         `https://staging.destinasian.com/wp-json/wp/v2/editorial?_embed&per_page=${PER_PAGE}&page=${p}`,
//         { signal: controllerRef.current.signal }
//       );

//       if (!res.ok) return;

//       const json = await res.json();
//       const maxPages = Number(res.headers.get("X-WP-TotalPages")) || 1;

//       const merged = p === 1 ? json : [...posts, ...json];

//       setPosts(merged);
//       setTotalPages(maxPages);

//       saveCache(merged, maxPages);
//     } catch (e) {
//       if (e.name !== "AbortError") console.error(e);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ----- FIRST LOAD -----
//   useEffect(() => {
//     const cache = loadCache();

//     if (cache) {
//       setPosts(cache.posts);
//       setTotalPages(cache.totalPages);
//       setLoading(false);

//       // revalidate silently
//       loadPage(1);
//     } else {
//       loadPage(1);
//     }
//   }, []);

//   // ----- LOAD MORE -----
//   const loadMore = () => {
//     if (page >= totalPages) return;
//     const next = page + 1;
//     setPage(next);
//     loadPage(next);
//   };

//   if (loading && posts.length === 0) return <p>Loading editorial...</p>;

//   return (
//     <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
//       <h2 style={{ marginBottom: "20px" }}>
//         Editorial — {posts.length} items
//       </h2>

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

//           return (
//             <article
//               key={post.id}
//               style={{
//                 border: "1px solid #ddd",
//                 borderRadius: "10px",
//                 padding: "15px",
//               }}
//             >
//               {img && (
//                 <img
//                   src={img}
//                   style={{
//                     width: "100%",
//                     height: "200px",
//                     objectFit: "cover",
//                     borderRadius: "10px",
//                   }}
//                 />
//               )}

//               <h3
//                 dangerouslySetInnerHTML={{ __html: post.title.rendered }}
//                 style={{ marginTop: "10px" }}
//               />

//               <div
//                 dangerouslySetInnerHTML={{
//                   __html: post.excerpt.rendered,
//                 }}
//                 style={{ color: "#555" }}
//               />
//             </article>
//           );
//         })}
//       </div>

//       {page < totalPages && (
//         <div style={{ textAlign: "center", marginTop: "30px" }}>
//           <button
//             style={{
//               padding: "12px 20px",
//               background: "#50c5b6",
//               color: "#fff",
//               borderRadius: "7px",
//               fontSize: "16px",
//             }}
//             onClick={loadMore}
//             disabled={loading}
//           >
//             {loading ? "Loading…" : "View More"}
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }
