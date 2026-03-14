/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import type {
  Category,
  MediaLibraryItem,
  PostStatus,
  Tag,
} from "@/src/types/content";
import type {
  ApiErrorResponse,
  TagsListResponse,
} from "@/src/types/api";
import styles from "./create.module.scss";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

type CreatePostResponse = {
  id: number;
};

type GalleryUploadResponse = {
  success: boolean;
  data?: MediaLibraryItem;
  error?: string;
};

function generateSlug(text = ""): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CreatePostPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const [postStatus, setPostStatus] = useState<PostStatus>("draft");
  const [publishAt, setPublishAt] = useState("");

  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImage, setGalleryImage] = useState<MediaLibraryItem | null>(
    null
  );
  const [uploading, setUploading] = useState(false);

  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [contentGalleryOpen, setContentGalleryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadMeta() {
      try {
        const [categoriesRes, tagsRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/tags"),
        ]);

        const categoriesData: unknown = await categoriesRes.json();
        const tagsData: TagsListResponse | { data?: Tag[] } = await tagsRes.json();

        if (!active) return;

        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        setTags(Array.isArray(tagsData.data) ? tagsData.data : []);
      } catch {
        if (!active) return;
        setCategories([]);
        setTags([]);
      }
    }

    void loadMeta();

    return () => {
      active = false;
    };
  }, []);

  function handleImageChange(event: {
    target: { files: FileList | null };
  }) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    setGalleryImage(null);
  }

  async function uploadToGalleryIfNeeded(
    file: File | null
  ): Promise<MediaLibraryItem | null> {
    if (!file) return null;

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/gallery/upload", {
        method: "POST",
        body: formData,
      });

      const data: GalleryUploadResponse = await res.json();

      if (!data.success || !data.data) {
        alert("Upload gallery gagal: " + (data.error || "unknown"));
        return null;
      }

      setGalleryImage(data.data);
      return data.data;
    } catch (error) {
      console.error(error);
      alert("Upload gallery gagal");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(targetStatus: PostStatus) {
    if (!title || !slug || !content) {
      alert("Judul, slug, dan content wajib diisi");
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      alert("Tanggal publish wajib diisi untuk schedule");
      return;
    }

    setSubmitting(true);

    let finalImageUrl = galleryImage?.url ?? null;

    if (selectedFile && !galleryImage) {
      const uploaded = await uploadToGalleryIfNeeded(selectedFile);
      if (!uploaded) {
        setSubmitting(false);
        return;
      }
      finalImageUrl = uploaded.url;
    }

    const payload = {
      title,
      slug,
      category_id: categoryId ? Number(categoryId) : null,
      content,
      featured_image: finalImageUrl,
      status: targetStatus,
      publish_at: targetStatus === "scheduled" ? publishAt : null,
    };

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        alert(err.error || "Gagal membuat post");
        return;
      }

      const data: CreatePostResponse = await res.json();

      if (selectedTagIds.length) {
        await fetch(`/api/posts/${data.id}/tags`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tagIds: selectedTagIds }),
        });
      }

      router.push("/admin/posts");
    } catch {
      alert("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.formContainer}>
      <h1>Create New Post</h1>

      <form>
        <div className={styles.field}>
          <label>Post Title</label>
          <input
            type="text"
            placeholder="Masukkan judul artikel"
            value={title}
            onChange={(event) => {
              const value = event.target.value;
              setTitle(value);
              setSlug(generateSlug(value));
            }}
            required
          />
        </div>

        <div className={styles.field}>
          <label>Slug (Auto Generated)</label>

          <div className={styles.slugWrapper}>
            <span className={styles.slugPrefix}>/posts/</span>
            <input
              type="text"
              value={slug}
              readOnly
              className={styles.slugInput}
            />
          </div>

          <small className={styles.helperText}>
            Slug dibuat otomatis dari judul dan tidak dapat diedit.
          </small>
        </div>

        <div className={styles.imageField}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className={styles.fileInput}
          />

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setGalleryModalOpen(true)}
            className={styles.galleryButton}
          >
            Choose from Gallery
          </Button>
        </div>

        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className={styles.previewImage}
          />
        )}

        {uploading && <p>Uploading image to gallery...</p>}

        <div className={styles.formSection}>
          <label className={styles.label}>
            Category
            <span className={styles.optional}> (optional)</span>
          </label>

          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={styles.select}
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <p className={styles.helperText}>
            Category helps organize posts and improves navigation.
          </p>
        </div>

        <div className={styles.tagBox}>
          <div className={styles.tagHeader}>
            <h3>Tags</h3>
            <span className={styles.tagCount}>
              {selectedTagIds.length} selected
            </span>
          </div>

          {tags.length ? (
            <div className={styles.tagList}>
              {tags.map((tag) => {
                const isActive = selectedTagIds.includes(tag.id);

                return (
                  <button
                    key={tag.id}
                    type="button"
                    className={`${styles.tagChip} ${
                      isActive ? styles.active : ""
                    }`}
                    onClick={() =>
                      setSelectedTagIds((prev) =>
                        isActive
                          ? prev.filter((tagId) => tagId !== tag.id)
                          : [...prev, tag.id]
                      )
                    }
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className={styles.emptyTag}>Belum ada tag tersedia.</p>
          )}
        </div>

        <div className={styles.contentGalleryButton}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setContentGalleryOpen(true)}
          >
            Insert Image from Gallery
          </Button>
        </div>

        <div className={styles.editorWrapper}>
          <JoditEditor value={content} onChange={setContent} />
        </div>

        <div className={styles.publishBox}>
          <label>Publish Setting</label>

          <select
            value={postStatus}
            onChange={(event) =>
              setPostStatus(event.target.value as PostStatus)
            }
          >
            <option value="draft">Draft</option>
            <option value="published">Publish Now</option>
            <option value="scheduled">Schedule</option>
          </select>

          {postStatus === "scheduled" && (
            <input
              type="datetime-local"
              value={publishAt}
              onChange={(event) => setPublishAt(event.target.value)}
            />
          )}
        </div>

        <div className={styles.formActions}>
          <Button
            type="button"
            variant="secondary"
            disabled={submitting || uploading}
            onClick={() => handleSubmit("draft")}
          >
            Save Draft
          </Button>

          <Button
            type="button"
            variant="primary"
            disabled={submitting || uploading}
            onClick={() => handleSubmit("published")}
          >
            {submitting ? "Publishing..." : "Publish"}
          </Button>

          {postStatus === "scheduled" && (
            <Button
              type="button"
              variant="outline"
              disabled={submitting || uploading}
              onClick={() => handleSubmit("scheduled")}
            >
              Schedule Post
            </Button>
          )}
        </div>
      </form>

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
                setGalleryImage(item);
                setImagePreview(item.url);
                setSelectedFile(null);
                setGalleryModalOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {contentGalleryOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setContentGalleryOpen(false)}
            >
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item: MediaLibraryItem) => {
                setContent(
                  (prev) =>
                    `${prev}<p><img src="${item.url}" alt="${
                      item.alt || ""
                    }" /></p>`
                );
                setContentGalleryOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
