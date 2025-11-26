"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import JoditEditor from "jodit-react";
import styles from "./edit.module.scss";

export default function EditPostPage() {
  const router = useRouter();
  const { id } = useParams();
  const editor = useRef(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auto Slug generator
  function generateSlug(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // LOAD CATEGORY LIST
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data));
  }, []);

  // LOAD POST DATA
  useEffect(() => {
    async function loadPost() {
      const res = await fetch(`/api/posts/${id}`);

      if (!res.ok) {
        alert("Gagal memuat data post");
        return;
      }

      const data = await res.json();

      setTitle(data.title);
      setSlug(data.slug);
      setContent(data.content);
      setFeaturedImage(data.featured_image);
      setCategoryId(data.category_id || "");
      setLoading(false);
    }

    loadPost();
  }, [id]);

  // UPDATE SUBMIT
  async function handleSubmit(e) {
    e.preventDefault();

    const res = await fetch(`/api/posts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug,
        content,
        featured_image: featuredImage,
        category_id: categoryId ? Number(categoryId) : null,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      alert(result.error || "Gagal update post");
      return;
    }

    router.push("/admin/posts");
  }

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.formContainer}>
      <h1>Edit Post</h1>

      <form onSubmit={handleSubmit}>
        
        {/* TITLE */}
        <label>Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSlug(generateSlug(e.target.value)); // auto slug dari title
          }}
          required
        />

        {/* SLUG */}
        <label>Slug</label>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
        />

        {/* FEATURED IMAGE */}
        <label>Featured Image (URL)</label>
        <input
          type="text"
          value={featuredImage}
          onChange={(e) => setFeaturedImage(e.target.value)}
        />

        {featuredImage && (
          <img
            src={featuredImage}
            alt="Preview"
            className={styles.imagePreview}
          />
        )}

        {/* CATEGORY */}
        <label>Category</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">-- No Category --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* CONTENT */}
        <label>Content</label>
        <JoditEditor
          ref={editor}
          value={content}
          tabIndex={1}
          onBlur={(newContent) => setContent(newContent)}
          onChange={() => {}}
          className={styles.quillEditor}
        />

        <button type="submit">Update Post</button>
      </form>
    </div>
  );
}
