/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import styles from "./CreatePage.module.scss";
import type {
  MediaLibraryItem,
  PostStatus,
  StoryCategory,
  StoryType,
} from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

function generateSlug(text = ""): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CreateStoryPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [storyCategoryId, setStoryCategoryId] = useState("");
  const [categories, setCategories] = useState<StoryCategory[]>([]);
  const [storyType, setStoryType] = useState<StoryType | "">("");
  const [featuredMedia, setFeaturedMedia] = useState<MediaLibraryItem | null>(
    null
  );
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [embedUrl, setEmbedUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const res = await fetch("/api/story-categories");
        const data: StoryCategory[] = await res.json();
        if (!active) return;
        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        if (!active) return;
        setCategories([]);
      }
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, []);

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
      story_category_id: Number(storyCategoryId),
      type: storyType,
      featured_media: storyType === "media" ? featuredMedia : null,
      embed_url: storyType === "embed" ? embedUrl : null,
      status: "published" as PostStatus,
    };

    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: ApiErrorResponse = await res.json();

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

      <div className={styles.field}>
        <label>Story Title</label>
        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setSlug(generateSlug(event.target.value));
          }}
        />
      </div>

      <div className={styles.field}>
        <label>Slug</label>
        <input value={slug} readOnly />
      </div>

      <div className={styles.field}>
        <label>Category</label>

        <select
          value={storyCategoryId}
          onChange={(event) => setStoryCategoryId(event.target.value)}
        >
          <option value="">-- Pilih Category --</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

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

      {storyType === "media" && (
        <div className={styles.mediaBox}>
          <Button variant="outline" onClick={() => setGalleryModalOpen(true)}>
            Choose from Gallery
          </Button>

          {featuredMedia && (
            <div className={styles.preview}>
              {featuredMedia.mime?.startsWith("video") ? (
                <video src={featuredMedia.url} controls />
              ) : (
                <img
                  src={featuredMedia.url}
                  alt={featuredMedia.alt || "Featured story media"}
                />
              )}
            </div>
          )}
        </div>
      )}

      {storyType === "embed" && (
        <div className={styles.field}>
          <label>Social Media Link</label>
          <input
            value={embedUrl}
            onChange={(event) => setEmbedUrl(event.target.value)}
            placeholder="Instagram / YouTube / TikTok"
          />
        </div>
      )}

      <div className={styles.formActions}>
        <Button disabled={submitting} onClick={handleSubmit}>
          {submitting ? "Saving..." : "Publish Story"}
        </Button>
      </div>

      {galleryModalOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setGalleryModalOpen(false)}
            >
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item: MediaLibraryItem) => {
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
