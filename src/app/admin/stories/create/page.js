"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import styles from "./create.module.scss";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";

export default function CreateStoryPage() {
  const router = useRouter();

  /* ==========================
     STORY STATE
  ========================== */
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  const [storyCategoryId, setStoryCategoryId] = useState("");
  const [categories, setCategories] = useState([]);

  /* ==========================
     STORY TYPE
  ========================== */
  const [storyType, setStoryType] = useState("");

  /* ==========================
     MEDIA STORY
  ========================== */
  const [featuredMedia, setFeaturedMedia] = useState(null);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);

  /* ==========================
     EMBED STORY
  ========================== */
  const [embedUrl, setEmbedUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);

  /* ==========================
     FETCH CATEGORIES
  ========================== */
  useEffect(() => {
    fetch("/api/story-categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(console.error);
  }, []);

  /* ==========================
     SLUG
  ========================== */
  function generateSlug(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /* ==========================
     SUBMIT
  ========================== */
  async function handleSubmit() {
    if (!title || !slug || !storyType || !storyCategoryId) {
      alert("Judul, kategori, dan tipe story wajib diisi");
      return;
    }

    if (storyType === "media" && !featuredMedia) {
      alert("Pilih media untuk story");
      return;
    }

    if (storyType === "embed" && !embedUrl) {
      alert("Masukkan link social media");
      return;
    }

    setSubmitting(true);

    const payload = {
      title,
      slug,
      story_category_id: storyCategoryId,
      type: storyType,
      featured_media: storyType === "media" ? featuredMedia : null,
      embed_url: storyType === "embed" ? embedUrl : null,
      status: "published",
    };

    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Gagal membuat story");
        return;
      }

      router.push("/admin/stories");
    } catch {
      alert("Terjadi kesalahan server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.formContainer}>
      <h1>Create New Story</h1>

      {/* TITLE */}
      <div className={styles.field}>
        <label>Story Title</label>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSlug(generateSlug(e.target.value));
          }}
        />
      </div>

      {/* SLUG */}
      <div className={styles.field}>
        <label>Slug</label>
        <input value={slug} readOnly />
      </div>

      {/* CATEGORY */}
      <div className={styles.field}>
        <label>Category</label>

        <select
          value={storyCategoryId}
          onChange={(e) => setStoryCategoryId(e.target.value)}
        >
          <option value="">-- Pilih Category --</option>

          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* STORY TYPE */}
      <div className={styles.field}>
        <label>Story Source</label>

        <div className={styles.storyTypeSelect}>
          <button
            type="button"
            className={storyType === "media" ? styles.active : ""}
            onClick={() => {
              setStoryType("media");
              setEmbedUrl("");
            }}
          >
            Media
          </button>

          <button
            type="button"
            className={storyType === "embed" ? styles.active : ""}
            onClick={() => {
              setStoryType("embed");
              setFeaturedMedia(null);
            }}
          >
            Embed
          </button>
        </div>
      </div>

      {/* MEDIA */}
      {storyType === "media" && (
        <div className={styles.mediaBox}>
          <Button variant="outline" onClick={() => setGalleryModalOpen(true)}>
            Choose from Gallery
          </Button>

          {featuredMedia && (
            <div className={styles.preview}>
              {featuredMedia.type === "video" ? (
                <video src={featuredMedia.url} controls />
              ) : (
                <img src={featuredMedia.url} />
              )}
            </div>
          )}
        </div>
      )}

      {/* EMBED */}
      {storyType === "embed" && (
        <div className={styles.field}>
          <label>Social Media Link</label>
          <input
            value={embedUrl}
            onChange={(e) => setEmbedUrl(e.target.value)}
            placeholder="Instagram / YouTube / TikTok"
          />
        </div>
      )}

      {/* ACTION */}
      <div className={styles.formActions}>
        <Button disabled={submitting} onClick={handleSubmit}>
          {submitting ? "Saving..." : "Publish Story"}
        </Button>
      </div>

      {/* GALLERY */}
      {galleryModalOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              className={styles.close}
              onClick={() => setGalleryModalOpen(false)}
            >
              ×
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item) => {
                setFeaturedMedia(item);
                setGalleryModalOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
