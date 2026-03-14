/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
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
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export default function CreateStoryPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [storyCategoryId, setStoryCategoryId] = useState("");
  const [categories, setCategories] = useState<StoryCategory[]>([]);
  const [storyType, setStoryType] = useState<StoryType | "">("");
  const [featuredMedia, setFeaturedMedia] = useState<MediaLibraryItem | null>(null);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [embedUrl, setEmbedUrl] = useState("");
  const [status, setStatus] = useState<PostStatus>("draft");
  const [publishAt, setPublishAt] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const res = await fetch("/api/story-categories");
        const data: StoryCategory[] = await res.json();
        if (!active) return;
        setCategories(Array.isArray(data) ? data : []);
      } catch {
        if (!active) return;
        setCategories([]);
      }
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, []);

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

  async function handleSubmit(targetStatus: PostStatus) {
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

    if (targetStatus === "scheduled" && !publishAt) {
      alert("Tanggal publish wajib diisi untuk schedule");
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
      status: targetStatus,
      publish_at: targetStatus === "scheduled" ? publishAt : null,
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
      <div className={styles.pageHeader}>
        <h1>Create Story</h1>
        <p className={styles.pageIntro}>
          Buat story baru dengan alur media atau embed yang lebih rapi.
        </p>
      </div>

      <div className={styles.editorLayout}>
        <section className={styles.editorColumn}>
          <div className={styles.editorCard}>
            <div className={styles.field}>
              <label>Story title</label>
              <input
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setSlug(generateSlug(event.target.value));
                }}
                placeholder="Masukkan judul story"
              />
            </div>

            <div className={styles.field}>
              <label>Slug</label>
              <div className={styles.slugWrapper}>
                <span className={styles.slugPrefix}>/stories/</span>
                <input
                  className={styles.slugInput}
                  value={slug}
                  onChange={(event) => setSlug(generateSlug(event.target.value))}
                  placeholder="story-slug"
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
                className={storyType === "media" ? styles.active : ""}
                onClick={() => {
                  setStoryType("media");
                  setEmbedUrl("");
                }}
              >
                Media Upload
              </button>
              <button
                type="button"
                className={storyType === "embed" ? styles.active : ""}
                onClick={() => {
                  setStoryType("embed");
                  setFeaturedMedia(null);
                }}
              >
                Social Embed
              </button>
            </div>

            {storyType === "media" && (
              <div className={styles.mediaBox}>
                <p className={styles.helperText}>
                  Pilih media vertikal dari galeri untuk story ini.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setGalleryModalOpen(true)}
                >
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
                <label>Social media link</label>
                <input
                  value={embedUrl}
                  onChange={(event) => setEmbedUrl(event.target.value)}
                  placeholder="Instagram / YouTube / TikTok"
                />
                <p className={styles.helperText}>
                  Gunakan URL publik dari platform yang ingin ditampilkan.
                </p>
              </div>
            )}
          </div>
        </section>

        <aside className={styles.sidebarColumn}>
          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Publish</h3>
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

              <div className={styles.formActions}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleSubmit("draft")}
                  disabled={submitting}
                >
                  Save Draft
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => handleSubmit("published")}
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Publish Story"}
                </Button>
                {status === "scheduled" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleSubmit("scheduled")}
                    disabled={submitting}
                  >
                    Schedule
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
              <li>Format story cocok untuk konten singkat dan visual.</li>
              <li>Gunakan media vertikal agar preview lebih proporsional.</li>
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
