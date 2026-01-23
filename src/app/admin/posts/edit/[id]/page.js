"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";

import dynamic from "next/dynamic";

import styles from "./edit.module.scss";
import Button from "@/src/components/ui/Button";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

export default function EditPostPage() {
  const router = useRouter();
  const { id } = useParams();
  const editor = useRef(null);

  /* ==========================
     POST STATE
  ========================== */
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState([]);

  /* ==========================
     PUBLISH STATE
  ========================== */
  const [postStatus, setPostStatus] = useState("draft");
  const [publishAt, setPublishAt] = useState("");

  /* ==========================
     TAG STATE
  ========================== */
  const [tags, setTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  /* ==========================
     IMAGE / GALLERY
  ========================== */
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImage, setGalleryImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  /* ==========================
     GALLERY MODAL
  ========================== */
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [contentGalleryOpen, setContentGalleryOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* ==========================
     FETCH CATEGORY & TAG
  ========================== */
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));

    fetch("/api/tags")
      .then((res) => res.json())
      .then((data) => setTags(Array.isArray(data) ? data : data.data || []))
      .catch(() => setTags([]));
  }, []);

  /* ==========================
     LOAD POST DATA
  ========================== */
  useEffect(() => {
    async function loadPost() {
      try {
        const res = await fetch(`/api/posts/${id}`);
        if (!res.ok) throw new Error("Gagal load post");

        const data = await res.json();

        setTitle(data.title);
        setSlug(data.slug);
        setContent(data.content);
        setCategoryId(data.category_id || "");
        setPostStatus(data.status || "draft");
        setPublishAt(
          data.publish_at
            ? new Date(data.publish_at).toISOString().slice(0, 16)
            : ""
        );

        if (data.featured_image) {
          setImagePreview(data.featured_image);
          setGalleryImage({ url: data.featured_image });
        }

        // normalize tags
        if (Array.isArray(data.tags)) {
          setSelectedTagIds(data.tags.map((t) => t.id));
        } else if (typeof data.tags === "string") {
          setSelectedTagIds(
            data.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          );
        }
      } catch (err) {
        alert("Gagal memuat data post");
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [id]);

  /* ==========================
     IMAGE HANDLER
  ========================== */
  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    setGalleryImage(null);
  }

  const uploadToGalleryIfNeeded = async (file) => {
    if (!file) return null;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/gallery/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!data.success) {
        alert("Upload gallery gagal");
        return null;
      }

      setGalleryImage(data.data);
      return data.data;
    } catch (err) {
      alert("Upload gallery gagal");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const openGalleryModal = () => {
    setGalleryModalOpen(true);
  };

  /* ==========================
     SUBMIT HANDLER
  ========================== */
  async function handleSubmit(targetStatus) {
    if (!title || !slug || !content) {
      alert("Judul, slug, dan content wajib diisi");
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      alert("Tanggal publish wajib diisi");
      return;
    }

    setSubmitting(true);

    let finalImageUrl = galleryImage?.url || null;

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
      category_id: categoryId || null,
      content,
      featured_image: finalImageUrl,
      status: targetStatus,
      publish_at: targetStatus === "scheduled" ? publishAt : null,
    };

    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Gagal update post");
        return;
      }

      if (selectedTagIds.length) {
        await fetch(`/api/posts/${id}/tags`, {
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

  if (loading) return <p>Loading...</p>;

  /* ==========================
     RENDER
  ========================== */
  return (
    <div className={styles.formContainer}>
      <h1>Edit Post</h1>

      <form>
        {/* TITLE */}
        <div className={styles.field}>
          <label>Post Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* SLUG */}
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

        {/* IMAGE */}
        <div className={styles.imageField}>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          <Button variant="outline" onClick={openGalleryModal}>
            Choose from Gallery
          </Button>
        </div>

        {imagePreview && (
          <img src={imagePreview} className={styles.previewImage} />
        )}

        {/* CATEGORY */}
        <div className={styles.formSection}>
          <label>Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Choose category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* TAGS */}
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
                        ? prev.filter((id) => id !== tag.id)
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

        {/* CONTENT GALLERY BUTTON */}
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
        
        {/* CONTENT */}
        <div className={styles.editorWrapper}>
          <JoditEditor value={content} onChange={setContent} />
        </div>

        {/* PUBLISH */}
        <div className={styles.publishBox}>
          <select
            value={postStatus}
            onChange={(e) => setPostStatus(e.target.value)}
          >
            <option value="draft">Draft</option>
            <option value="published">Publish Now</option>
            <option value="scheduled">Schedule</option>
          </select>

          {postStatus === "scheduled" && (
            <input
              type="datetime-local"
              value={publishAt}
              onChange={(e) => setPublishAt(e.target.value)}
            />
          )}
        </div>

        {/* ACTION */}
        <div className={styles.formActions}>
          <Button onClick={() => handleSubmit("draft")}>Save Draft</Button>
          <Button variant="primary" onClick={() => handleSubmit("published")}>
            Update & Publish
          </Button>
          {postStatus === "scheduled" && (
            <Button variant="outline" onClick={() => handleSubmit("scheduled")}>
              Update Schedule
            </Button>
          )}
        </div>
      </form>

      {/* GALLERY MODAL (SAMA) */}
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
                setGalleryImage(item);
                setImagePreview(item.url);
                setSelectedFile(null);
                setGalleryModalOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* CONTENT GALLERY MODAL */}
      {contentGalleryOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              className={styles.close}
              onClick={() => setContentGalleryOpen(false)}
            >
              ×
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item) => {
                setContent(
                  (prev) =>
                    prev +
                    `<p><img src="${item.url}" alt="${item.alt || ""}" /></p>`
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
