/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import Button from "@/src/components/ui/Button";
import type {
  Category,
  MediaLibraryItem,
  PostRecord,
  PostStatus,
  Tag,
} from "@/src/types/content";
import type { ApiErrorResponse, TagsListResponse } from "@/src/types/api";
import styles from "./edit.module.scss";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

type EditablePostResponse = PostRecord & {
  tags?: Array<Pick<Tag, "id">> | string | null;
};

type GalleryUploadResponse = {
  success: boolean;
  data?: MediaLibraryItem;
};

function generateSlug(text = ""): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeTagIds(
  rawTags: EditablePostResponse["tags"]
): number[] {
  if (Array.isArray(rawTags)) {
    return rawTags
      .map((tag) => tag.id)
      .filter((id): id is number => Number.isFinite(id));
  }

  if (typeof rawTags === "string") {
    return rawTags
      .split(",")
      .map((tagId) => Number(tagId.trim()))
      .filter((id) => Number.isFinite(id));
  }

  return [];
}

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams<{ id: string | string[] }>();
  const postId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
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

  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    let active = true;

    async function loadPost() {
      if (!postId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/posts/${postId}`);
        if (!res.ok) {
          throw new Error("Gagal load post");
        }

        const data: EditablePostResponse = await res.json();

        if (!active) return;

        setTitle(data.title ?? "");
        setSlug(data.slug ?? "");
        setSlugTouched(true);
        setContent(data.content ?? "");
        setCategoryId(data.category_id ? String(data.category_id) : "");
        setPostStatus(data.status ?? "draft");
        setPublishAt(
          data.publish_at
            ? new Date(data.publish_at).toISOString().slice(0, 16)
            : ""
        );

        if (data.featured_image) {
          setImagePreview(data.featured_image);
          setGalleryImage({
            id: 0,
            filename: "featured-image",
            url: data.featured_image,
            mime: "image/*",
            title: null,
            alt: null,
          });
        } else {
          setImagePreview("");
          setGalleryImage(null);
        }

        setSelectedTagIds(normalizeTagIds(data.tags));
      } catch {
        alert("Gagal memuat data post");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPost();

    return () => {
      active = false;
    };
  }, [postId]);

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
        alert("Upload gallery gagal");
        return null;
      }

      setGalleryImage(data.data);
      return data.data;
    } catch {
      alert("Upload gallery gagal");
      return null;
    } finally {
      setUploading(false);
    }
  }

  function openGalleryModal() {
    setGalleryModalOpen(true);
  }

  async function handleSubmit(targetStatus: PostStatus) {
    if (!title || !slug || !content) {
      alert("Judul, slug, dan content wajib diisi");
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      alert("Tanggal publish wajib diisi");
      return;
    }

    if (!postId) {
      alert("ID post tidak ditemukan");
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
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        alert(err.error || "Gagal update post");
        return;
      }

      await fetch(`/api/posts/${postId}/tags`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tagIds: selectedTagIds }),
      });

      router.push("/admin/posts");
    } catch {
      alert("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.formContainer}>
      <h1>Edit Post</h1>

      <form>
        <div className={styles.field}>
          <label>Post Title</label>
          <input
            type="text"
            value={title}
            onChange={(event) => {
              const value = event.target.value;
              setTitle(value);

              if (!slugTouched) {
                setSlug(generateSlug(value));
              }
            }}
            required
          />
        </div>

        <div className={styles.field}>
          <label>Slug</label>
          <div className={styles.slugWrapper}>
            <span className={styles.slugPrefix}>/posts/</span>
            <input
              type="text"
              value={slug}
              readOnly
              className={styles.slugInput}
            />
          </div>
        </div>

        <div className={styles.imageField}>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          <Button variant="outline" onClick={openGalleryModal}>
            Choose from Gallery
          </Button>
        </div>

        {imagePreview && (
          <img
            src={imagePreview}
            alt="Featured image preview"
            className={styles.previewImage}
          />
        )}

        <div className={styles.formSection}>
          <label>Category</label>
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Choose category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.tagBox}>
          <div className={styles.tagList}>
            {tags.map((tag) => {
              const active = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  className={`${styles.tagChip} ${active ? styles.active : ""}`}
                  onClick={() =>
                    setSelectedTagIds((prev) =>
                      active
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
            onClick={() => handleSubmit("draft")}
            disabled={submitting || uploading}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            onClick={() => handleSubmit("published")}
            disabled={submitting || uploading}
          >
            Update & Publish
          </Button>
          {postStatus === "scheduled" && (
            <Button
              variant="outline"
              onClick={() => handleSubmit("scheduled")}
              disabled={submitting || uploading}
            >
              Update Schedule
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
