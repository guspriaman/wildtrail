"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import styles from "./create.module.scss";
import Button from "@/src/components/ui/Button";
const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

export default function CreatePostPage() {
  const router = useRouter();
  const editor = useRef(null);

  // POST STATES
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState([]);

  // TAGS
  const [tags, setTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  // IMAGE / GALLERY
  const [selectedFile, setSelectedFile] = useState(null); // file baru
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImage, setGalleryImage] = useState(null); // {id, url, filename,...}
  const [uploading, setUploading] = useState(false);

  // GALLERY MODAL
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [galleryPage, setGalleryPage] = useState(1);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);

  // ==========================
  // FETCH CATEGORIES & TAGS
  // ==========================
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

  // ==========================
  // SLUG GENERATOR
  // ==========================
  function generateSlug(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // ==========================
  // HANDLE IMAGE SELECT / UPLOAD
  // ==========================
  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    setGalleryImage(null); // reset gallery image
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
      if (data.success) {
        setGalleryImage(data.data);
        setUploading(false);
        return data.data;
      } else {
        alert("Upload gallery gagal: " + (data.error || "unknown"));
        setUploading(false);
        return null;
      }
    } catch (err) {
      console.error(err);
      alert("Upload gallery gagal");
      setUploading(false);
      return null;
    }
  };

  // ==========================
  // FETCH GALLERY ITEMS
  // ==========================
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

  // ==========================
  // SUBMIT POST
  // ==========================
  async function handleSubmit(e) {
    e.preventDefault();

    if (!title || !slug || !content) {
      alert("Judul, slug, dan content wajib diisi");
      return;
    }

    let finalImageUrl = galleryImage?.url || null;

    // upload file baru jika ada
    if (selectedFile && !galleryImage) {
      const uploaded = await uploadToGalleryIfNeeded(selectedFile);
      if (!uploaded) return;
      finalImageUrl = uploaded.url;
    }

    const payload = {
      title,
      slug,
      category_id: categoryId || null,
      content,
      featured_image: finalImageUrl || null,
    };

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        alert(err.error || "Gagal membuat post");
        return;
      }

      const data = await res.json();
      const postId = data.id ?? data.insertId ?? data.postId ?? null;
      if (!postId) {
        alert("Gagal menentukan ID post setelah membuat");
        return;
      }

      // assign tags
      if (selectedTagIds.length) {
        await fetch(`/api/posts/${postId}/tags`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tagIds: selectedTagIds }),
        });
      }

      router.push("/admin/posts");
    } catch (err) {
      console.error(err);
      alert("Gagal membuat post");
    }
  }

  return (
    <div className={styles.formContainer}>
      <h1>Create New Post</h1>

      <form onSubmit={handleSubmit}>
        {/* TITLE */}
        <input
          type="text"
          placeholder="Post Title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSlug(generateSlug(e.target.value));
          }}
          required
        />

        {/* SLUG */}
        <input
          type="text"
          placeholder="Slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
        />

        {/* IMAGE / GALLERY */}
        <div style={{ margin: "1rem 0" }}>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={openGalleryModal}
            className="ml-2"
          >
            Choose from Gallery
          </Button>
        </div>

        {/* PREVIEW */}
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className={styles.previewImage}
          />
        )}
        {uploading && <p>Uploading image to gallery...</p>}

        {/* CATEGORY */}
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">-- Select Category --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* TAG SELECTOR */}
        <div className={styles.tagBox}>
          <h3>Select Tags</h3>
          {tags.length ? (
            tags.map((tag) => (
              <label key={tag.id} className={styles.tagItem}>
                <input
                  type="checkbox"
                  value={tag.id}
                  onChange={(e) => {
                    const tagId = Number(e.target.value);
                    setSelectedTagIds((prev) =>
                      e.target.checked
                        ? Array.from(new Set([...prev, tagId]))
                        : prev.filter((id) => id !== tagId)
                    );
                  }}
                />
                {tag.name}
              </label>
            ))
          ) : (
            <p style={{ color: "#666", fontSize: 14 }}>
              Belum ada tag tersedia.
            </p>
          )}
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

        {/* <button type="submit">Create Post</button> */}
        <Button type="submit" variant="primary" size="md">
          Create Post
        </Button>
      </form>

      {/* ===================== */}
      {/* GALLERY MODAL */}
      {/* ===================== */}
      {galleryModalOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              className={styles.close}
              onClick={() => setGalleryModalOpen(false)}
            >
              ×
            </button>
            <h3>Select Image from Gallery</h3>
            {galleryLoading ? (
              <p>Loading...</p>
            ) : (
              <div className={styles.galleryGrid}>
                {galleryItems.map((item) => (
                  <div
                    key={item.id}
                    className={styles.galleryCard}
                    onClick={() => selectGalleryImage(item)}
                  >
                    <img src={item.url} alt={item.filename} />
                  </div>
                ))}
              </div>
            )}
            <div className={styles.pagination}>
              <button
                disabled={galleryPage <= 1}
                onClick={() => loadGallery(galleryPage - 1)}
              >
                Prev
              </button>
              <span>Page {galleryPage}</span>
              <button onClick={() => loadGallery(galleryPage + 1)}>Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
