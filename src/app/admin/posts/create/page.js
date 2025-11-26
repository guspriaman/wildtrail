"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

import styles from "./create.module.scss";

import dynamic from "next/dynamic";

const JoditEditor = dynamic(() => import("jodit-react"), {
  ssr: false,
});

export default function CreatePostPage() {
  const router = useRouter();
  const editor = useRef(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState([]);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // ==========================
  // LOAD CATEGORIES
  // ==========================
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(() => alert("Gagal mengambil kategori"));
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
  // UPLOAD IMAGE
  // ==========================
  async function handleImageUpload(file) {
    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const result = await res.json();

    if (result.url) {
      setImageUrl(result.url); // Simpan URL
    } else {
      alert("Upload gagal");
    }
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    setImagePreview(URL.createObjectURL(file));

    handleImageUpload(file); // upload langsung
  }

  // ==========================
  // SUBMIT POST
  // ==========================
  async function handleSubmit(e) {
    e.preventDefault();

    if (!title || !slug || !content) {
      alert("Judul, slug, dan content wajib diisi");
      return;
    }

    const payload = {
      title,
      slug,
      category_id: categoryId,
      content,
      featured_image: imageUrl, // simpan URL upload
    };

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (result.error) {
      alert(result.error);
      return;
    }

    router.push("/admin/posts");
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

        {/* IMAGE UPLOAD */}
        <input type="file" accept="image/*" onChange={handleImageChange} />

        {/* PREVIEW */}
        {imagePreview && (
          <img src={imagePreview} alt="Preview" className={styles.previewImage} />
        )}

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

        {/* CONTENT */}
        <div className={styles.editorWrapper}>
          <JoditEditor
            ref={editor}
            value={content}
            tabIndex={1}
            onChange={(newContent) => setContent(newContent)}
          />
        </div>

        <button type="submit">Create Post</button>

      </form>
    </div>
  );
}