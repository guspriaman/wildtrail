// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";

// export default function PostDetailPage({ params }) {
//   const id = params.id; // langsung ambil params ID, tidak async

//   const [post, setPost] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!id) return;

//     async function loadDetail() {
//       try {
//         setLoading(true);

//         const res = await fetch(`/api/posts/${id}`, { cache: "no-store" });
//         const data = await res.json();

//         if (!res.ok || data?.error) {
//           setPost(null);
//           return;
//         }

//         let cleanContent = data.content?.replace(
//           /<meta[^>]*charset[^>]*>/gi,
//           ""
//         );

//         setPost({
//           ...data,
//           content: cleanContent,
//           category_name: data.category_name || data.category || "-",
//           tags: data.tags || "-",
//         });
//       } catch (err) {
//         console.error("❌ Gagal load detail post:", err);
//         setPost(null);
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadDetail();
//   }, [id]);

//   if (loading) return <p>Memuat data post...</p>;
//   if (!post) return <p>Post tidak ditemukan...</p>;

//   return (
//     <article style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
//       <h1
//         style={{
//           marginBottom: "15px",
//           color: "#427A76",
//           fontSize: "2.3rem",
//           lineHeight: "1.2",
//         }}
//       >
//         {post.title}
//       </h1>

//       {post.featured_image && (
//         <div
//           style={{
//             width: "100%",
//             height: "420px",
//             position: "relative",
//             marginBottom: "25px",
//             borderRadius: "10px",
//             overflow: "hidden",
//           }}
//         >
//           <Image
//             src={post.featured_image}
//             alt={post.title}
//             fill
//             style={{ objectFit: "cover" }}
//             priority
//           />
//         </div>
//       )}

//       <div
//         style={{
//           lineHeight: "1.8",
//           fontSize: "1.05rem",
//           color: "#333",
//         }}
//         dangerouslySetInnerHTML={{ __html: post.content }}
//       />

//       <p style={{ marginTop: "25px", fontStyle: "italic", color: "#555" }}>
//         Tags: {post.tags}
//       </p>

//       <p style={{ marginTop: "5px", opacity: 0.7 }}>
//         Category: {post.category_name}
//       </p>
//     </article>
//   );
// }

// "use client";

// import React, { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";

// export default function PostDetailPage({ params }) {
//   const { id } = React.use(params);

//   const [post, setPost] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!id) return;

//     async function loadDetail() {
//       try {
//         setLoading(true);

//         const res = await fetch(`/api/posts/${id}`, { cache: "no-store" });
//         const data = await res.json();

//         if (!res.ok || data?.error) {
//           setPost(null);
//           return;
//         }

//         // Bersihkan meta charset di content
//         const cleanContent = data.content?.replace(
//           /<meta[^>]*charset[^>]*>/gi,
//           ""
//         );

//         // --- Normalisasi TAGS ---
//         let normalizedTags = [];

//         if (Array.isArray(data.tags)) {
//           normalizedTags = data.tags;
//         } else if (typeof data.tags === "string") {
//           normalizedTags = data.tags
//             .split(",")
//             .map((t) => t.trim())
//             .filter((t) => t !== "")
//             .map((t) => ({
//               name: t,
//               slug: t.toLowerCase().replace(/\s+/g, "-"),
//             }));
//         }

//         // --- Normalisasi CATEGORY ---
//         const categoryName =
//           data.category_name ||
//           data.category ||
//           data.categoryTitle ||
//           data.category_label ||
//           "-";

//         const categorySlug =
//           data.category_slug ||
//           data.categorySlug ||
//           (categoryName !== "-"
//             ? categoryName.toLowerCase().replace(/\s+/g, "-")
//             : "");

//         setPost({
//           ...data,
//           content: cleanContent,
//           category_name: categoryName,
//           category_slug: categorySlug,
//           tags: normalizedTags,
//         });
//       } catch (err) {
//         console.error("❌ Gagal load detail post:", err);
//         setPost(null);
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadDetail();
//   }, [id]);

//   if (loading) return <p>Memuat data post...</p>;
//   if (!post) return <p>Post tidak ditemukan...</p>;

//   return (
//     <article style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
//       <h1
//         style={{
//           marginBottom: "15px",
//           color: "#427A76",
//           fontSize: "2.3rem",
//           lineHeight: "1.2",
//         }}
//       >
//         {post.title}
//       </h1>

//       {post.featured_image && (
//         <div
//           style={{
//             width: "100%",
//             height: "420px",
//             position: "relative",
//             marginBottom: "25px",
//             borderRadius: "10px",
//             overflow: "hidden",
//           }}
//         >
//           <Image
//             src={post.featured_image}
//             alt={post.title}
//             fill
//             style={{ objectFit: "cover" }}
//             priority
//           />
//         </div>
//       )}

//       <div
//         style={{
//           lineHeight: "1.8",
//           fontSize: "1.05rem",
//           color: "#333",
//         }}
//         dangerouslySetInnerHTML={{ __html: post.content }}
//       />

//       {/* TAGS */}
//       <div style={{ marginTop: "25px" }}>
//         <strong style={{ display: "block", marginBottom: "8px" }}>Tags:</strong>

//         {post.tags.length > 0 ? (
//           <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
//             {post.tags.map((tag) => (
//               <Link
//                 key={tag.slug}
//                 href={`/tags/${tag.slug}`}
//                 style={{
//                   padding: "6px 12px",
//                   borderRadius: "6px",
//                   background: "#e3f2f2",
//                   color: "#1f5753",
//                   fontSize: "0.9rem",
//                   textDecoration: "none",
//                 }}
//               >
//                 {tag.name}
//               </Link>
//             ))}
//           </div>
//         ) : (
//           <p style={{ opacity: 0.6 }}>Tidak ada tag</p>
//         )}
//       </div>

//       {/* CATEGORY */}
//       <div style={{ marginTop: "20px" }}>
//         <strong style={{ display: "block", marginBottom: "8px" }}>
//           Category:
//         </strong>

//         {post.category_slug ? (
//           <Link
//             href={`/category/${post.category_slug}`}
//             style={{
//               padding: "6px 12px",
//               borderRadius: "6px",
//               background: "#dfe9ff",
//               color: "#1d3f8f",
//               fontSize: "0.9rem",
//               textDecoration: "none",
//             }}
//           >
//             {post.category_name}
//           </Link>
//         ) : (
//           <p style={{ opacity: 0.6 }}>Tidak ada kategori</p>
//         )}
//       </div>
//     </article>
//   );
// }













"use client";

import React from "react";
import PostDetail from "@/src/components/post/PostDetail";

export default function Page({ params }) {
  // ⬅ params wajib dibuka pakai React.use()
  const { id } = React.use(params);

  return <PostDetail id={id} />;
}

