"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PostDetail from "@/src/components/post/PostDetail";
import CommentForm from "@/src/components/comments/CommentForm";
import CommentList from "@/src/components/comments/CommentList";
import LikeButton from "@/src/components/button/LikeButton";
import RelatedByCategory from "@/src/components/RelatedPosts/RelatedByCategory";
import RelatedByTags from "@/src/components/RelatedPosts/RelatedByTags";
import type { PostRecord, Tag } from "@/src/types/content";
import "./PostDetailPage.scss";

type PostTag =
  | string
  | { name?: string | null }
  | number;

type PostDetailResponse = PostRecord & {
  tags?: string | PostTag[] | null;
  category_slug?: string | null;
};

type NormalizedTag = {
  name: string;
  slug: string;
};

type NormalizedPost = PostDetailResponse & {
  tags: NormalizedTag[];
  category_slug: string | null;
};

function slugify(text = ""): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
}

function cleanHtml(html = ""): string {
  if (!html) return "";
  return html.replace(/<meta[^>]*charset[^>]*>/gi, "");
}

function normalizeTags(tags: PostDetailResponse["tags"]): NormalizedTag[] {
  if (!tags) return [];

  if (typeof tags === "string") {
    return tags.split(",").map((tag) => ({
      name: tag.trim(),
      slug: slugify(tag),
    }));
  }

  if (Array.isArray(tags)) {
    if (typeof tags[0] === "number") {
      return [];
    }

    return tags.map((tag) => {
      const tagName =
        typeof tag === "string"
          ? tag
          : typeof tag === "object" && tag
            ? (tag.name ?? "")
            : "";

      return {
        name: tagName,
        slug: slugify(tagName),
      };
    });
  }

  return [];
}

export default function Page() {
  const params = useParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [post, setPost] = useState<NormalizedPost | null>(null);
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

        const data: PostDetailResponse & { error?: string } = await res.json();

        if (!res.ok || data?.error) {
          throw new Error("Post tidak ditemukan");
        }

        setPost({
          ...data,
          content: cleanHtml(data.content),
          tags: normalizeTags(data.tags),
          category_slug: data.category_name ? slugify(data.category_name) : null,
        });
      } catch (fetchError) {
        if (
          typeof fetchError === "object" &&
          fetchError &&
          "name" in fetchError &&
          fetchError.name === "AbortError"
        ) {
          return;
        }

        if (fetchError instanceof Error) {
          setError(fetchError.message || "Gagal memuat post");
        } else {
          setError("Gagal memuat post");
        }
        setPost(null);
      } finally {
        setLoading(false);
      }
    }

    void loadDetail();
    return () => controller.abort();
  }, [id]);

  if (loading) return <p>Memuat data post...</p>;
  if (error) return <p>{error}</p>;
  if (!post || !id) return <p>Post tidak ditemukan.</p>;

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
