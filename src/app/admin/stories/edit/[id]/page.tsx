/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import Toast from "@/src/components/Toast/Toast";
import styles from "./EditPage.module.scss";
import type {
  MediaLibraryItem,
  StoryCategory,
  StoryRecord,
  StoryType,
} from "@/src/types/content";

type ToastState = {
  type: "success" | "error";
  message: string;
};

type StoryMedia = MediaLibraryItem | null;

function slugify(text = ""): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeFeaturedMedia(
  media: StoryRecord["featured_media"]
): StoryMedia {
  if (!media || Array.isArray(media) || typeof media !== "object") {
    return null;
  }

  const url = "url" in media ? media.url : null;
  if (typeof url !== "string" || !url) {
    return null;
  }

  return {
    id: typeof media.id === "number" ? media.id : 0,
    filename: typeof media.filename === "string" ? media.filename : "story-media",
    url,
    mime: typeof media.mime === "string" ? media.mime : "image/*",
    title: typeof media.title === "string" ? media.title : null,
    alt: typeof media.alt === "string" ? media.alt : null,
  };
}

export default function EditStory() {
  const params = useParams<{ id: string | string[] }>();
  const storyId = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [storyCategoryId, setStoryCategoryId] = useState("");
  const [categories, setCategories] = useState<StoryCategory[]>([]);
  const [storyType, setStoryType] = useState<StoryType>("media");
  const [featuredMedia, setFeaturedMedia] = useState<StoryMedia>(null);
  const [embedUrl, setEmbedUrl] = useState("");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [categoriesRes, storyRes] = await Promise.all([
          fetch("/api/story-categories"),
          fetch(`/api/stories/${storyId}`),
        ]);

        const cats: StoryCategory[] = await categoriesRes.json();
        const story: StoryRecord = await storyRes.json();

        if (!active) return;

        setCategories(Array.isArray(cats) ? cats : []);
        setTitle(story.title ?? "");
        setSlug(story.slug ?? "");
        setStoryCategoryId(
          story.story_category_id ? String(story.story_category_id) : ""
        );
        setStoryType(story.type || "media");
        setFeaturedMedia(normalizeFeaturedMedia(story.featured_media));
        setEmbedUrl(story.embed_url || "");
      } catch {
        if (!active) return;
        setToast({ type: "error", message: "Gagal load story" });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [storyId]);

  async function handleSave() {
    if (!storyId) {
      setToast({ type: "error", message: "ID story tidak valid" });
      return;
    }

    const payload = {
      title,
      slug,
      story_category_id: storyCategoryId ? Number(storyCategoryId) : null,
      type: storyType,
      featured_media: storyType === "media" ? featuredMedia : null,
      embed_url: storyType === "embed" ? embedUrl : null,
    };

    try {
      const res = await fetch(`/api/stories/${storyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };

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

  if (loading) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.formContainer}>
      <h1>Edit Story</h1>

      <label>Title</label>
      <input
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          setSlug(slugify(event.target.value));
        }}
      />

      <label>Slug</label>
      <input value={slug} readOnly />

      <label>Category</label>
      <select
        value={storyCategoryId}
        onChange={(event) => setStoryCategoryId(event.target.value)}
      >
        <option value="">- Select Category -</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <div className={styles.storyTypeSelect}>
        <button
          type="button"
          onClick={() => setStoryType("media")}
          className={storyType === "media" ? styles.active : ""}
        >
          Media
        </button>

        <button
          type="button"
          onClick={() => setStoryType("embed")}
          className={storyType === "embed" ? styles.active : ""}
        >
          Embed
        </button>
      </div>

      {storyType === "media" && (
        <>
          <Button onClick={() => setGalleryOpen(true)}>Change Media</Button>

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
        </>
      )}

      {storyType === "embed" && (
        <>
          <label>Embed URL (IG / YouTube / TikTok)</label>
          <input
            placeholder="https://..."
            value={embedUrl}
            onChange={(event) => setEmbedUrl(event.target.value)}
          />
        </>
      )}

      <div className={styles.formActions}>
        <Button onClick={handleSave}>Update Story</Button>
      </div>

      {galleryOpen && (
        <GalleryPicker
          mode="select"
          onSelect={(media: MediaLibraryItem) => {
            setFeaturedMedia(media);
            setGalleryOpen(false);
          }}
        />
      )}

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
