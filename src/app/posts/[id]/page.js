"use client";

import { useEffect, useState } from "react";
import PostDetail from "@/src/components/post/PostDetail";
import CommentForm from "@/src/components/comments/CommentForm";
import CommentList from "@/src/components/comments/CommentList";
import LikeButton from "@/src/components/button/LikeButton";
import RelatedByCategory from "@/src/components/RelatedPosts/RelatedByCategory";
import RelatedByTags from "@/src/components/RelatedPosts/RelatedByTags";
import { useParams } from "next/navigation";
import "./postPage.scss";

/* ==========================
   HELPERS
========================== */
function slugify(text = "") {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
}

function cleanHtml(html = "") {
  if (!html) return "";
  return html.replace(/<meta[^>]*charset[^>]*>/gi, "");
}

/**
 * Normalize tags from ANY backend shape
 * - string  -> "js, react"
 * - array   -> ["js", "react"]
 * - array id-> [1,2,3] (ignore safely)
 */
function normalizeTags(tags) {
  if (!tags) return [];

  // STRING: "js, react"
  if (typeof tags === "string") {
    return tags.split(",").map((t) => ({
      name: t.trim(),
      slug: slugify(t),
    }));
  }

  // ARRAY
  if (Array.isArray(tags)) {
    // ARRAY OF NUMBER (ID ONLY) → skip render
    if (typeof tags[0] === "number") {
      return [];
    }

    // ARRAY OF OBJECT / STRING
    return tags.map((t) => ({
      name: t.name ?? t,
      slug: slugify(t.name ?? t),
    }));
  }

  return [];
}

/* ==========================
   PAGE
========================== */
export default function Page() {
  const { id } = useParams();  

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    async function loadDetail() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/posts/${id}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await res.json();

        if (!res.ok || data?.error) {
          throw new Error("Post tidak ditemukan");
        }

        setPost({
          ...data,
          content: cleanHtml(data.content),
          tags: normalizeTags(data.tags),
          category_slug: data.category_name
            ? slugify(data.category_name)
            : null,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Gagal memuat post");
          setPost(null);
        }
      } finally {
        setLoading(false);
      }
    }

    loadDetail();
    return () => controller.abort();
  }, [id]);

  /* ==========================
     RENDER STATE
  ========================== */
  if (loading) return <p>Memuat data post...</p>;
  if (error) return <p>{error}</p>;
  if (!post) return <p>Post tidak ditemukan.</p>;

  return (
    <div className="postPage">
      <PostDetail post={post} />
  
      <LikeButton postId={id} postTitle={post.title} />
  
      <section className="related">
        <RelatedByCategory postId={id} />
        <RelatedByTags postId={id} />
      </section>
  
      <hr />
  
      <h2 className="commentTitle">Komentar</h2>
  
      <CommentForm postId={id} />
      <CommentList postId={id} />
    </div>
  );
  
}
