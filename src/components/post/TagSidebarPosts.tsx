"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import styles from "./TagSidebarPosts.module.scss";
import type { PostWithTagSummary, Tag } from "@/src/types/content";
import type { TagsListResponse } from "@/src/types/api";

type SidebarPost = PostWithTagSummary & {
  likes?: number;
  comment_count?: number;
};

interface TagSidebarPostsProps {
  apiEndpoint?: string;
}

function resolveImage(src = ""): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function slugify(text = ""): string {
  return text.toLowerCase().trim().replace(/\s+/g, "-");
}

function excerpt(html = "", limit = 120): string {
  const text = stripHtml(html);
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

export default function TagSidebarPosts({
  apiEndpoint = "/api",
}: TagSidebarPostsProps) {
  const router = useRouter();

  const [tags, setTags] = useState<Tag[]>([]);
  const [posts, setPosts] = useState<SidebarPost[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchTag, setSearchTag] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const perPage = 6;

  useEffect(() => {
    let active = true;

    async function initialLoad() {
      const [tagsRes, postsRes] = await Promise.all([
        fetch(`${apiEndpoint}/tags`),
        fetch(`${apiEndpoint}/posts`),
      ]);

      const [tagsData, postsData]: [TagsListResponse, SidebarPost[]] =
        await Promise.all([tagsRes.json(), postsRes.json()]);

      if (!active) return;

      setTags(Array.isArray(tagsData?.data) ? tagsData.data : []);
      setPosts(Array.isArray(postsData) ? postsData : []);
      setPage(1);
      setLoading(false);
    }

    void initialLoad();

    return () => {
      active = false;
    };
  }, [apiEndpoint]);

  useEffect(() => {
    let active = true;

    async function syncPosts() {
      try {
        setLoading(true);
        const res = await fetch(`${apiEndpoint}/posts`);
        const data: SidebarPost[] = await res.json();
        const list = Array.isArray(data) ? data : [];

        const filtered = selectedTag
          ? list.filter((post) =>
              (post.tags || "")
                .toLowerCase()
                .split(",")
                .map((tag) => tag.trim())
                .includes(selectedTag.toLowerCase())
            )
          : list;

        if (!active) return;
        setPosts(filtered);
        setPage(1);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void syncPosts();

    return () => {
      active = false;
    };
  }, [apiEndpoint, selectedTag]);

  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(searchTag.toLowerCase())
  );

  const totalPages = Math.ceil(posts.length / perPage);
  const paginatedPosts = posts.slice((page - 1) * perPage, page * perPage);

  return (
    <aside className={styles.wrapper}>
      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="Cari tag..."
          value={searchTag}
          className={styles.searchInput}
          onChange={(event) => {
            setSearchTag(event.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
        />

        {showDropdown && (
          <div className={styles.dropdown}>
            <button
              className={styles.dropdownItem}
              onClick={() => {
                setSelectedTag(null);
                setSearchTag("");
                setShowDropdown(false);
              }}
            >
              Semua Post
            </button>

            {filteredTags.length === 0 && (
              <p className={styles.noTag}>Tag tidak ditemukan</p>
            )}

            {filteredTags.map((tag) => (
              <button
                key={tag.id}
                className={styles.dropdownItem}
                onClick={() => {
                  setSelectedTag(tag.name);
                  setSearchTag(tag.name);
                  setShowDropdown(false);
                }}
              >
                #{tag.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <section className={styles.postArea}>
        {loading ? (
          <p className={styles.loading}>Memuat post...</p>
        ) : paginatedPosts.length === 0 ? (
          <p className={styles.empty}>Tidak ada post</p>
        ) : (
          paginatedPosts.map((post) => {
            const categorySlug = post.category_name
              ? slugify(post.category_name)
              : null;

            return (
              <article
                key={post.id}
                className={styles.card}
                onClick={() => router.push(`/posts/${post.id}`)}
              >
                <div className={styles.imageWrapper}>
                  <Image
                    src={resolveImage(post.featured_image || "")}
                    alt={post.title}
                    fill
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div className={styles.content}>
                  {post.category_name && categorySlug && (
                    <span
                      className={styles.category}
                      onClick={(event: { stopPropagation(): void }) => {
                        event.stopPropagation();
                        router.push(`/category/${categorySlug}`);
                      }}
                    >
                      {post.category_name}
                    </span>
                  )}

                  <h4 className={styles.title}>{post.title}</h4>

                  <div className={styles.meta}>
                    <span>Like {post.likes ?? 0}</span>
                    <span>Komentar {post.comment_count ?? 0}</span>
                  </div>

                  <p className={styles.desc}>{excerpt(post.content)}</p>
                </div>
              </article>
            );
          })
        )}

        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Prev
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </aside>
  );
}
