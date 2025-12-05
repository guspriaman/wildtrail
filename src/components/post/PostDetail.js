// "use client";

// import React, { useEffect, useState } from "react";

// export default function PostDetail({ id }) {
//   const [post, setPost] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     async function loadPost() {
//       try {
//         const res = await fetch(`/api/posts/${id}`);
//         const data = await res.json();
//         setPost(data);
//       } catch (error) {
//         console.error("Gagal memuat post:", error);
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadPost();
//   }, [id]);

//   if (loading) return <p>Loading...</p>;
//   if (!post) return <p>Post tidak ditemukan.</p>;

//   return (
//     <div className="postDetail">

//       {/* Featured Image */}
//       {post.featured_image && (
//         <img
//           src={post.featured_image}
//           alt={post.title}
//           className="featuredImage"
//         />
//       )}

//       {/* Judul */}
//       <h1 className="postTitle">{post.title}</h1>

//       {/* Info */}
//       <div className="postMeta">
//         <span>Kategori: {post.category_id || "Tanpa kategori"}</span>
//         <span> • </span>
//         <span>{new Date(post.created_at).toLocaleDateString()}</span>
//       </div>

//       {/* Konten */}
//       <div
//         className="postContent"
//         dangerouslySetInnerHTML={{ __html: post.content }}
//       />
//     </div>
//   );
// }

// "use client";

// import React, { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostDetail.module.scss";

// export default function PostDetail({ id }) {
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
//             .filter(Boolean)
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
//           (categoryName !== "-" ? categoryName.toLowerCase().replace(/\s+/g, "-") : "");

//         setPost({
//           ...data,
//           content: cleanContent,
//           tags: normalizedTags,
//           category_name: categoryName,
//           category_slug: categorySlug,
//         });
//       } catch (error) {
//         console.error("❌ Error memuat detail:", error);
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
//     <article className={styles.wrapper}>
//       {/* TITLE */}
//       <h1 className={styles.title}>{post.title}</h1>

//       {/* FEATURED IMAGE */}
//       {post.featured_image && (
//         <div className={styles.featuredImage}>
//           <Image
//             src={post.featured_image}
//             alt={post.title}
//             fill
//             style={{ objectFit: "cover" }}
//             priority
//           />
//         </div>
//       )}

//       {/* CONTENT */}
//       <div
//         className={styles.content}
//         dangerouslySetInnerHTML={{ __html: post.content }}
//       />

//       {/* TAGS */}
//       <div className={styles.tagsWrapper}>
//         <strong>Tags:</strong>

//         {post.tags.length > 0 ? (
//           <div className={styles.tagsList}>
//             {post.tags.map((tag) => (
//               <Link key={tag.slug} href={`/tags/${tag.slug}`} className={styles.tag}>
//                 {tag.name}
//               </Link>
//             ))}
//           </div>
//         ) : (
//           <p className={styles.empty}>Tidak ada tag</p>
//         )}
//       </div>

//       {/* CATEGORY */}
//       <div className={styles.categoryWrapper}>
//         <strong>Category:</strong>

//         {post.category_slug ? (
//           <Link
//             href={`/category/${post.category_slug}`}
//             className={styles.category}
//           >
//             {post.category_name}
//           </Link>
//         ) : (
//           <p className={styles.empty}>Tidak ada kategori</p>
//         )}
//       </div>
//     </article>
//   );
// }

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./PostDetail.module.scss";

export default function PostDetail({ id }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function loadDetail() {
      try {
        setLoading(true);

        const res = await fetch(`/api/posts/${id}`, { cache: "no-store" });
        const data = await res.json();

        if (!res.ok || data?.error) {
          setPost(null);
          return;
        }

        // Bersihkan meta charset di content
        const cleanContent = data.content?.replace(
          /<meta[^>]*charset[^>]*>/gi,
          ""
        );

        // --- Normalisasi TAGS ---
        let normalizedTags = [];
        if (Array.isArray(data.tags)) {
          normalizedTags = data.tags.map((t) => ({
            name: t.name || t,
            slug:
              t.slug ||
              (typeof t === "string"
                ? t.toLowerCase().replace(/\s+/g, "-")
                : t.name?.toLowerCase().replace(/\s+/g, "-")),
          }));
        } else if (typeof data.tags === "string") {
          normalizedTags = data.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .map((t) => ({
              name: t,
              slug: t.toLowerCase().replace(/\s+/g, "-"),
            }));
        }

        // --- Normalisasi CATEGORY ---
        const categoryName =
          data.category_name ||
          data.category ||
          data.categoryTitle ||
          data.category_label ||
          "-";

        const categorySlug =
          data.category_slug ||
          data.categorySlug ||
          (categoryName !== "-"
            ? categoryName.toLowerCase().replace(/\s+/g, "-")
            : "");

        setPost({
          ...data,
          content: cleanContent,
          tags: normalizedTags,
          category_name: categoryName,
          category_slug: categorySlug,
        });
      } catch (error) {
        console.error("❌ Error memuat detail:", error);
        setPost(null);
      } finally {
        setLoading(false);
      }
    }

    loadDetail();
  }, [id]);

  if (loading) return <p>Memuat data post...</p>;
  if (!post) return <p>Post tidak ditemukan...</p>;

  return (
    <article className={styles.wrapper}>

      {/* FEATURED IMAGE */}
      {post.featured_image && (
        <div className={styles.featuredImage}>
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            style={{ objectFit: "cover" }}
            priority
          />
        </div>
      )}

      {/* TITLE */}
      <h1 className={styles.title}>{post.title}</h1>
      <div className={styles.categoryWrapper}>
        <strong>Category:</strong>

        {post.category_slug ? (
          <Link
            href={`/category/${post.category_slug}`} // arahkan ke URL category
            className={styles.category}
          >
            {post.category_name}
          </Link>
        ) : (
          <p className={styles.empty}>Tidak ada kategori</p>
        )}
      </div>

      {/* TAGS */}
      <div className={styles.tagsWrapper}>
        <strong>Tags:</strong>

        {post.tags.length > 0 ? (
          <div className={styles.tagsList}>
            {post.tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/tags/${tag.slug}`}
                className={styles.tag}
              >
                {tag.name}
              </Link>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>Tidak ada tag</p>
        )}
      </div>
      {/* CONTENT */}
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}
