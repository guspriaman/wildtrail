"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./edit.module.scss";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import Toast from "@/src/components/Toast/Toast";

export default function EditStory() {
  const { id } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [storyCategoryId, setStoryCategoryId] = useState("");
  const [categories, setCategories] = useState([]);

  const [storyType, setStoryType] = useState("media");
  const [featuredMedia, setFeaturedMedia] = useState(null);
  const [embedUrl, setEmbedUrl] = useState("");

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [toast, setToast] = useState(null);

  /* ================= LOAD ================= */

  useEffect(() => {
    async function load() {
      try {
        const cats = await fetch("/api/story-categories").then((r) => r.json());
        setCategories(cats || []);

        const story = await fetch(`/api/stories/${id}`).then((r) => r.json());

        setTitle(story.title);
        setSlug(story.slug);
        setStoryCategoryId(story.story_category_id || "");
        setStoryType(story.type || "media");
        setFeaturedMedia(story.featured_media || null);
        setEmbedUrl(story.embed_url || "");
      } catch {
        setToast({ type: "error", message: "Gagal load story" });
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  /* ================= HELPERS ================= */

  function slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /* ================= SAVE ================= */

  async function handleSave() {
    const payload = {
      title,
      slug,
      story_category_id: storyCategoryId || null,
      type: storyType,
      featured_media: storyType === "media" ? featuredMedia : null,
      embed_url: storyType === "embed" ? embedUrl : null,
    };

    try {
      const res = await fetch(`/api/stories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setToast({ type: "error", message: data.error || "Update gagal" });
        return;
      }

      setToast({ type: "success", message: "Story updated" });

      setTimeout(() => router.push("/admin/stories"), 800);
    } catch {
      setToast({ type: "error", message: "Server error" });
    }
  }

  if (loading) return <p className={styles.loading}>Loading...</p>;

  return (
    <div className={styles.formContainer}>
      <h1>Edit Story</h1>

      {/* TITLE */}
      <label>Title</label>
      <input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setSlug(slugify(e.target.value));
        }}
      />

      {/* SLUG */}
      <label>Slug</label>
      <input value={slug} readOnly />

      {/* CATEGORY */}
      <label>Category</label>
      <select
        value={storyCategoryId}
        onChange={(e) => setStoryCategoryId(e.target.value)}
      >
        <option value="">— Select Category —</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      {/* TYPE */}
      <div className={styles.storyTypeSelect}>
        <button
          onClick={() => setStoryType("media")}
          className={storyType === "media" ? styles.active : ""}
        >
          Media
        </button>

        <button
          onClick={() => setStoryType("embed")}
          className={storyType === "embed" ? styles.active : ""}
        >
          Embed
        </button>
      </div>

      {/* MEDIA */}
      {storyType === "media" && (
        <>
          <Button onClick={() => setGalleryOpen(true)}>Change Media</Button>

          {featuredMedia && (
            <div className={styles.preview}>
              {featuredMedia.type === "video" ? (
                <video src={featuredMedia.url} controls />
              ) : (
                <img src={featuredMedia.url} />
              )}
            </div>
          )}
        </>
      )}

      {/* EMBED */}
      {storyType === "embed" && (
        <>
          <label>Embed URL (IG / YouTube / TikTok)</label>
          <input
            placeholder="https://..."
            value={embedUrl}
            onChange={(e) => setEmbedUrl(e.target.value)}
          />
        </>
      )}

      <div className={styles.formActions}>
        <Button onClick={handleSave}>Update Story</Button>
      </div>

      {/* GALLERY */}
      {galleryOpen && (
        <GalleryPicker
          mode="select"
          onSelect={(m) => {
            setFeaturedMedia(m);
            setGalleryOpen(false);
          }}
          onClose={() => setGalleryOpen(false)}
        />
      )}

      {/* TOAST */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
