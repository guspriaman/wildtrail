"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import styles from "./TagSidebarPostsV2.module.scss";
import type { PostWithTagSummary, Tag } from "@/src/types/content";
import type { TagsListResponse } from "@/src/types/api";

type SidebarPost = PostWithTagSummary & {
  likes?: number;
  comment_count?: number;
};

interface TagSidebarPostsProps {
  apiEndpoint?: string;
  initialTags?: Tag[];
  initialPosts?: SidebarPost[];
}

function resolveImage(src = ""): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http") || src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function excerpt(html = "", limit = 120): string {
  const text = stripHtml(html);
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

export default function TagSidebarPosts({
  apiEndpoint = "/api",
  initialTags = [],
  initialPosts = [],
}: TagSidebarPostsProps) {
  const router = useRouter();

  const [tags, setTags] = useState<Tag[]>(initialTags);
  const [posts, setPosts] = useState<SidebarPost[]>(initialPosts);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchTag, setSearchTag] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(initialPosts.length === 0);
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    let active = true;

    async function initialLoad() {
      if (initialTags.length && initialPosts.length) {
        setLoading(false);
        return;
      }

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
  }, [apiEndpoint, initialPosts, initialTags]);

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
          placeholder="Search for a landscape marker..."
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
              All routes
            </button>

            {filteredTags.length === 0 && (
              <p className={styles.noTag}>No markers were found</p>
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
          <p className={styles.loading}>Gathering fresh routes...</p>
        ) : paginatedPosts.length === 0 ? (
          <p className={styles.empty}>No routes are resting here yet</p>
        ) : (
          paginatedPosts.map((post) => {
            const categorySlug = post.category_slug || null;
            const summary = post.excerpt?.trim()
              ? excerpt(post.excerpt, 120)
              : excerpt(post.content || "", 120);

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
                    <span>{post.likes ?? 0} appreciations</span>
                    <span>{post.comment_count ?? 0} notes</span>
                  </div>

                  <p className={styles.desc}>{summary}</p>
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
              Back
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
