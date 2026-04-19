/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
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
  PostStatus,
} from "@/src/types/content";

type ToastState = {
  type: "success" | "error";
  message: string;
};

type StoryMedia = MediaLibraryItem | null;

function slugify(text = ""): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function normalizeFeaturedMedia(media: StoryRecord["featured_media"]): StoryMedia {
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
  const [status, setStatus] = useState<PostStatus>("draft");
  const [publishAt, setPublishAt] = useState("");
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
        setStoryCategoryId(story.story_category_id ? String(story.story_category_id) : "");
        setStoryType(story.type || "media");
        setFeaturedMedia(normalizeFeaturedMedia(story.featured_media));
        setEmbedUrl(story.embed_url || "");
        setStatus(story.status || "draft");
        setPublishAt(story.publish_at ? new Date(story.publish_at).toISOString().slice(0, 16) : "");
      } catch {
        if (!active) return;
        setToast({ type: "error", message: "Gagal load story" });
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [storyId]);

  const checklist = useMemo(
    () => [
      { label: "Title added", done: Boolean(title.trim()) },
      { label: "Slug ready", done: Boolean(slug.trim()) },
      { label: "Category selected", done: Boolean(storyCategoryId) },
      { label: "Story source selected", done: Boolean(storyType) },
      {
        label: storyType === "embed" ? "Embed URL added" : "Media selected",
        done: storyType === "embed" ? Boolean(embedUrl.trim()) : Boolean(featuredMedia),
      },
    ],
    [embedUrl, featuredMedia, slug, storyCategoryId, storyType, title]
  );

  async function handleSave(targetStatus: PostStatus) {
    if (!storyId) {
      setToast({ type: "error", message: "ID story tidak valid" });
      return;
    }

    if (!title || !slug || !storyType || !storyCategoryId) {
      setToast({ type: "error", message: "Judul, kategori, dan tipe story wajib diisi" });
      return;
    }

    if (storyType === "media" && !featuredMedia) {
      setToast({ type: "error", message: "Pilih media untuk story" });
      return;
    }

    if (storyType === "embed" && !embedUrl) {
      setToast({ type: "error", message: "Masukkan link social media" });
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      setToast({ type: "error", message: "Tanggal publish wajib diisi" });
      return;
    }

    const payload = {
      title,
      slug,
      story_category_id: storyCategoryId ? Number(storyCategoryId) : null,
      type: storyType,
      featured_media: storyType === "media" ? featuredMedia : null,
      embed_url: storyType === "embed" ? embedUrl : null,
      status: targetStatus,
      publish_at: targetStatus === "scheduled" ? publishAt : null,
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
      <div className={styles.pageHeader}>
        <div className={styles.pageHeaderContent}>
          <div>
            <h1>Edit Story</h1>
            <p className={styles.pageIntro}>
              Perbarui source, kategori, dan status story dengan layout editor yang lebih fokus.
            </p>
          </div>
          <div className={styles.pageQuickActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => handleSave("draft")}>
              Save Draft
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => handleSave("published")}>
              Update Story
            </Button>
          </div>
        </div>
      </div>

      <div className={styles.editorLayout}>
        <section className={styles.editorColumn}>
          <div className={styles.editorCard}>
            <div className={styles.field}>
              <label>Title</label>
              <input
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setSlug(slugify(event.target.value));
                }}
              />
            </div>

            <div className={styles.field}>
              <label>Slug</label>
              <div className={styles.slugWrapper}>
                <span className={styles.slugPrefix}>/stories/</span>
                <input
                  className={styles.slugInput}
                  value={slug}
                  onChange={(event) => setSlug(slugify(event.target.value))}
                />
              </div>
            </div>
          </div>

          <div className={styles.editorCard}>
            <div className={styles.contentToolbar}>
              <h2>Story Source</h2>
            </div>

            <div className={styles.storyTypeSelect}>
              <button
                type="button"
                onClick={() => setStoryType("media")}
                className={storyType === "media" ? styles.active : ""}
              >
                Media Upload
              </button>
              <button
                type="button"
                onClick={() => setStoryType("embed")}
                className={storyType === "embed" ? styles.active : ""}
              >
                Social Embed
              </button>
            </div>

            {storyType === "media" && (
              <div className={styles.mediaBox}>
                <p className={styles.helperText}>Ganti media jika ingin memperbarui asset story.</p>
                <Button type="button" variant="outline" onClick={() => setGalleryOpen(true)}>
                  Change Media
                </Button>
                {featuredMedia ? (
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
                ) : (
                  <div className={styles.mediaPlaceholder}>Belum ada media story dipilih.</div>
                )}
                <div className={styles.mediaMeta}>
                  <div><span>Type</span><strong>{featuredMedia?.mime?.startsWith("video") ? "Video" : featuredMedia ? "Image" : "None"}</strong></div>
                  <div><span>Status</span><strong>{featuredMedia ? "Ready" : "Waiting"}</strong></div>
                </div>
              </div>
            )}

            {storyType === "embed" && (
              <div className={styles.field}>
                <label>Embed URL</label>
                <input
                  placeholder="https://..."
                  value={embedUrl}
                  onChange={(event) => setEmbedUrl(event.target.value)}
                />
              </div>
            )}
          </div>
        </section>

        <aside className={styles.sidebarColumn}>
          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Publish</h3>
            </div>
            <div className={styles.publishSummary}>
              <span className={styles.summaryLabel}>Current Status</span>
              <div className={styles.summaryPills}>
                <span className={styles.statusPill}>{status}</span>
                <span className={styles.statusPill}>{storyType}</span>
              </div>
            </div>
            <div className={styles.publishBox}>
              <label>Status</label>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as PostStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Publish now</option>
                <option value="scheduled">Schedule</option>
              </select>
              {status === "scheduled" && (
                <input
                  type="datetime-local"
                  value={publishAt}
                  onChange={(event) => setPublishAt(event.target.value)}
                />
              )}
              <div className={styles.publishMeta}>
                <div><span>Publish time</span><strong>{publishAt || "Immediately"}</strong></div>
                <div><span>Source mode</span><strong>{storyType}</strong></div>
              </div>
              <div className={styles.formActions}>
                <Button type="button" variant="secondary" onClick={() => handleSave("draft")}>
                  Save Draft
                </Button>
                <Button type="button" variant="primary" onClick={() => handleSave("published")}>
                  Update Story
                </Button>
                {status === "scheduled" && (
                  <Button type="button" variant="outline" onClick={() => handleSave("scheduled")}>
                    Update Schedule
                  </Button>
                )}
              </div>
            </div>
          </section>

          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Story Settings</h3>
            </div>
            <div className={styles.formSection}>
              <label>Category</label>
              <select
                value={storyCategoryId}
                onChange={(event) => setStoryCategoryId(event.target.value)}
              >
                <option value="">Choose category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <ul className={styles.infoList}>
              <li>Pastikan format media tetap vertikal untuk hasil terbaik.</li>
              <li>Embed cocok untuk highlight konten sosial yang sudah tayang.</li>
            </ul>
          </section>

          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Checklist</h3>
            </div>
            <div className={styles.checklist}>
              {checklist.map((item) => (
                <div key={item.label} className={styles.checkItem}>
                  <span>{item.label}</span>
                  <span className={item.done ? styles.checkDone : styles.checkPending}>
                    {item.done ? "Done" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {galleryOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button type="button" className={styles.close} onClick={() => setGalleryOpen(false)}>
              x
            </button>
            <GalleryPicker
              mode="select"
              onSelect={(media: MediaLibraryItem) => {
                setFeaturedMedia(media);
                setGalleryOpen(false);
              }}
            />
          </div>
        </div>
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
