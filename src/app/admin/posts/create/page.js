"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

import styles from "./create.module.scss";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

export default function CreatePostPage() {
  const router = useRouter();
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
     PUBLISH STATE (NEW)
  ========================== */
  const [postStatus, setPostStatus] = useState("draft"); // draft | published | scheduled
  const [publishAt, setPublishAt] = useState("");

  /* ==========================
     TAG STATE
  ========================== */
  const [tags, setTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  /* ==========================
     IMAGE / GALLERY STATE
  ========================== */
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImage, setGalleryImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  /* ==========================
     GALLERY MODAL STATE
  ========================== */
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [galleryPage, setGalleryPage] = useState(1);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);

  /* ==========================
   CONTENT GALLERY STATE (NEW)
========================== */
  const [contentGalleryOpen, setContentGalleryOpen] = useState(false);
  const [contentGalleryItems, setContentGalleryItems] = useState([]);
  const [contentGalleryLoading, setContentGalleryLoading] = useState(false);
  const [contentGalleryPage, setContentGalleryPage] = useState(1);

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
    // fetch("/api/tags")
    //   .then((res) => res.json())
    //   .then((data) => {
    //     const raw = Array.isArray(data) ? data : data.data || [];

    //     // ✅ FILTER TAG POST + SORT
    //     const postTags = raw
    //       .filter((t) => t.type === "post")
    //       .sort((a, b) => a.name.localeCompare(b.name));

    //     setTags(postTags);
    //   })
    //   .catch(() => setTags([]));
  }, []);

  /* ==========================
     SLUG GENERATOR
  ========================== */
  function generateSlug(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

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
        alert("Upload gallery gagal: " + (data.error || "unknown"));
        return null;
      }

      setGalleryImage(data.data);
      return data.data;
    } catch (err) {
      console.error(err);
      alert("Upload gallery gagal");
      return null;
    } finally {
      setUploading(false);
    }
  };

  /* ==========================
     GALLERY FETCH
  ========================== */
  const loadGallery = async (page = 1) => {
    setGalleryLoading(true);

    try {
      const res = await fetch(
        `/api/gallery/list?page=${page}&perPage=24&type=image`
      );
      const json = await res.json();

      if (json.success) {
        setGalleryItems(json.data);
        setGalleryPage(page);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGalleryLoading(false);
    }
  };

  const openGalleryModal = () => {
    loadGallery(1);
    setGalleryModalOpen(true);
  };

  const selectGalleryImage = (item) => {
    setGalleryImage(item);
    setImagePreview(item.url);
    setSelectedFile(null);
    setGalleryModalOpen(false);
  };

  const loadContentGallery = async (page = 1) => {
    setContentGalleryLoading(true);
    try {
      const res = await fetch(
        `/api/gallery/list?page=${page}&perPage=24&type=image`
      );
      const json = await res.json();
      if (json.success) {
        setContentGalleryItems(json.data);
        setContentGalleryPage(page);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setContentGalleryLoading(false);
    }
  };

  const openContentGallery = () => {
    loadContentGallery(1);
    setContentGalleryOpen(true);
  };

  const insertImageToContent = (item) => {
    const imgHtml = `<p><img src="${item.url}" alt="${item.alt || ""}" /></p>`;
    setContent((prev) => prev + imgHtml);
    setContentGalleryOpen(false);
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
      alert("Tanggal publish wajib diisi untuk schedule");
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
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Gagal membuat post");
        return;
      }

      const data = await res.json();
      const postId = data.id;

      if (selectedTagIds.length) {
        await fetch(`/api/posts/${postId}/tags`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tagIds: selectedTagIds }),
        });
      }

      router.push("/admin/posts");
    } catch (err) {
      alert("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  /* ==========================
     RENDER
  ========================== */
  return (
    <div className={styles.formContainer}>
      <h1>Create New Post</h1>

      <form onSubmit={handleSubmit}>
        {/* TITLE */}
        <div className={styles.field}>
          <label>Post Title</label>
          <input
            type="text"
            placeholder="Masukkan judul artikel"
            value={title}
            onChange={(e) => {
              const value = e.target.value;
              setTitle(value);
              setSlug(generateSlug(value));
            }}
            required
          />
        </div>

        {/* SLUG */}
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

        {/* IMAGE / GALLERY */}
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
            onClick={openGalleryModal}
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

        {/* CATEGORY */}
        <div className={styles.formSection}>
          <label className={styles.label}>
            Category
            <span className={styles.optional}> (optional)</span>
          </label>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={styles.select}
          >
            <option value="">Choose a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <p className={styles.helperText}>
            Category helps organize posts and improves navigation.
          </p>
        </div>

        {/* TAGS */}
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
          ) : (
            <p className={styles.emptyTag}>Belum ada tag tersedia.</p>
          )}
        </div>

        {/* CONTENT GALLERY BUTTON */}
        <div className={styles.contentGalleryButton}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openContentGallery}
          >
            Insert Image from Gallery
          </Button>
        </div>

        {/* CONTENT */}
        <div className={styles.editorWrapper}>
          <JoditEditor
            ref={editor}
            value={content}
            tabIndex={1}
            onChange={(newContent) => setContent(newContent)}
          />
        </div>

        {/* PUBLISH SETTING */}
        <div className={styles.publishBox}>
          <label>Publish Setting</label>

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
          {/* SAVE DRAFT */}
          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={() => handleSubmit("draft")}
          >
            Save Draft
          </Button>

          {/* PUBLISH NOW */}
          <Button
            type="button"
            variant="primary"
            disabled={submitting}
            onClick={() => handleSubmit("published")}
          >
            {submitting ? "Publishing..." : "Publish"}
          </Button>

          {/* SCHEDULE */}
          {postStatus === "scheduled" && (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => handleSubmit("scheduled")}
            >
              Schedule Post
            </Button>
          )}
        </div>
      </form>

      {/* GALLERY MODAL */}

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
