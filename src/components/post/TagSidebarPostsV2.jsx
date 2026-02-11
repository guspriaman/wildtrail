"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import styles from "./TagSidebarPostsV2.module.scss";

/* ================= HELPERS ================= */
function resolveImage(src) {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http") || src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = "") {
  return html.replace(/<[^>]*>/g, "");
}

function slugify(text = "") {
  return text.toLowerCase().trim().replace(/\s+/g, "-");
}

function excerpt(html = "", limit = 120) {
  const text = stripHtml(html);
  return text.length > limit ? text.slice(0, limit) + "..." : text;
}

/* ================= COMPONENT ================= */
export default function TagSidebarPosts({ apiEndpoint = "/api" }) {
  const router = useRouter();

  const [tags, setTags] = useState([]);
  const [posts, setPosts] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [searchTag, setSearchTag] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const perPage = 6;

  /* ================= FETCH TAGS ================= */
  async function loadTags() {
    const res = await fetch(`${apiEndpoint}/tags`);
    const data = await res.json();
    setTags(Array.isArray(data?.data) ? data.data : []);
  }

  /* ================= FETCH POSTS ================= */
  async function loadPosts(tagName = null) {
    try {
      setLoading(true);
      const res = await fetch(`${apiEndpoint}/posts`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];

      const filtered = tagName
        ? list.filter((p) =>
            (p.tags || "")
              .toLowerCase()
              .split(",")
              .map((x) => x.trim())
              .includes(tagName.toLowerCase())
          )
        : list;

      setPosts(filtered);
      setPage(1);
    } finally {
      setLoading(false);
    }
  }

  /* ================= EFFECTS ================= */
  useEffect(() => {
    loadTags();
    loadPosts(null);
  }, []);

  useEffect(() => {
    loadPosts(selectedTag);
  }, [selectedTag]);

  /* ================= FILTER TAGS ================= */
  const filteredTags = useMemo(() => {
    return tags.filter((t) =>
      t.name.toLowerCase().includes(searchTag.toLowerCase())
    );
  }, [tags, searchTag]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(posts.length / perPage);
  const paginatedPosts = posts.slice((page - 1) * perPage, page * perPage);

  return (
    <aside className={styles.wrapper}>
      {/* SEARCH TAG */}
      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="Cari tag..."
          value={searchTag}
          className={styles.searchInput}
          onChange={(e) => {
            setSearchTag(e.target.value);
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

      {/* POST LIST */}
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
                    src={resolveImage(post.featured_image)}
                    alt={post.title}
                    fill
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div className={styles.content}>
                  {post.category_name && (
                    <span
                      className={styles.category}
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/category/${categorySlug}`);
                      }}
                    >
                      {post.category_name}
                    </span>
                  )}

                  <h4 className={styles.title}>{post.title}</h4>

                  <div className={styles.meta}>
                    <span>👍 {post.likes ?? 0}</span>
                    <span>💬 {post.comment_count ?? 0}</span>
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
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </aside>
  );
}
