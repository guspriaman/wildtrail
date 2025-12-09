// "use client";

// import { use, useEffect, useState } from "react";
// import PostDetail from "@/src/components/post/PostDetail";
// import CommentForm from "@/src/components/comments/CommentForm";
// import CommentList from "@/src/components/comments/CommentList";
// import LikeButton from "@/src/components/button/LikeButton";


// export default function Page({ params }) {
//   // params sekarang adalah promise, gunakan React.use() untuk unwrap
//   const { id } = use(params);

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

//         const cleanContent = data.content?.replace(
//           /<meta[^>]*charset[^>]*>/gi,
//           ""
//         );

//         // Normalisasi tags
//         let normalizedTags = [];
//         if (Array.isArray(data.tags)) {
//           normalizedTags = data.tags.map((t) => ({
//             name: t.name || t,
//             slug:
//               t.slug ||
//               (typeof t === "string"
//                 ? t.toLowerCase().replace(/\s+/g, "-")
//                 : t.name?.toLowerCase().replace(/\s+/g, "-")),
//           }));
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

//         // Normalisasi category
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
//           tags: normalizedTags,
//           category_name: categoryName,
//           category_slug: categorySlug,
//         });
//       } catch (err) {
//         console.error("❌ Load detail error:", err);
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
//     <div style={{ maxWidth: "800px", margin: "0 auto" }}>
//       <PostDetail post={post} />
//       <LikeButton postId={id} />
//       <hr style={{ margin: "40px 0" }} />
//       <h2>Tinggalkan Komentar</h2>
//       <CommentForm postId={id} onSuccess={() => console.log("Komentar terkirim")} />
//       <CommentList postId={id} />
//     </div>
//   );
// }


"use client";

import React, { useEffect, useState, use } from "react";
import PostDetail from "@/src/components/post/PostDetail";
import CommentForm from "@/src/components/comments/CommentForm";
import CommentList from "@/src/components/comments/CommentList";
import LikeButton from "@/src/components/button/LikeButton";

export default function Page({ params }) {
  // Unwrap params menggunakan React.use()
  const unwrappedParams = use(params);
  const id = unwrappedParams?.id;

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

        const cleanContent = data.content?.replace(
          /<meta[^>]*charset[^>]*>/gi,
          ""
        );

        // Normalisasi tags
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

        // Normalisasi category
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
      } catch (err) {
        console.error("❌ Load detail error:", err);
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
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      {/* Tampilan post */}
      <PostDetail post={post} />

      {/* Like button, pass postTitle untuk update summary */}
      <LikeButton postId={id} postTitle={post.title || post.category_name} />

      <hr style={{ margin: "40px 0" }} />

      {/* Form komentar */}
      <h2>Tinggalkan Komentar</h2>
      <CommentForm postId={id} onSuccess={() => console.log("Komentar terkirim")} />

      {/* List komentar */}
      <CommentList postId={id} />
    </div>
  );
}
