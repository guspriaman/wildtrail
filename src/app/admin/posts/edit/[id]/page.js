// "use client";

// import { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import JoditEditor from "jodit-react";
// import styles from "./edit.module.scss";

// export default function EditPostPage() {
//   const router = useRouter();
//   const { id } = useParams();
//   const editor = useRef(null);

//   const [title, setTitle] = useState("");
//   const [slug, setSlug] = useState("");
//   const [content, setContent] = useState("");
//   const [featuredImage, setFeaturedImage] = useState("");
//   const [categoryId, setCategoryId] = useState("");
//   const [categories, setCategories] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // Auto Slug generator
//   function generateSlug(text) {
//     return text
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, "-")
//       .replace(/^-+|-+$/g, "");
//   }

//   // LOAD CATEGORY LIST
//   useEffect(() => {
//     fetch("/api/categories")
//       .then((res) => res.json())
//       .then((data) => setCategories(data));
//   }, []);

//   // LOAD POST DATA
//   useEffect(() => {
//     async function loadPost() {
//       const res = await fetch(`/api/posts/${id}`);

//       if (!res.ok) {
//         alert("Gagal memuat data post");
//         return;
//       }

//       const data = await res.json();

//       setTitle(data.title);
//       setSlug(data.slug);
//       setContent(data.content);
//       setFeaturedImage(data.featured_image);
//       setCategoryId(data.category_id || "");
//       setLoading(false);
//     }

//     loadPost();
//   }, [id]);

//   // UPDATE SUBMIT
//   async function handleSubmit(e) {
//     e.preventDefault();

//     const res = await fetch(`/api/posts/${id}`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         title,
//         slug,
//         content,
//         featured_image: featuredImage,
//         category_id: categoryId ? Number(categoryId) : null,
//       }),
//     });

//     const result = await res.json();

//     if (!res.ok) {
//       alert(result.error || "Gagal update post");
//       return;
//     }

//     router.push("/admin/posts");
//   }

//   if (loading) return <p>Loading...</p>;

//   return (
//     <div className={styles.formContainer}>
//       <h1>Edit Post</h1>

//       <form onSubmit={handleSubmit}>

//         {/* TITLE */}
//         <label>Title</label>
//         <input
//           type="text"
//           value={title}
//           onChange={(e) => {
//             setTitle(e.target.value);
//             setSlug(generateSlug(e.target.value)); // auto slug dari title
//           }}
//           required
//         />

//         {/* SLUG */}
//         <label>Slug</label>
//         <input
//           type="text"
//           value={slug}
//           onChange={(e) => setSlug(e.target.value)}
//           required
//         />

//         {/* FEATURED IMAGE */}
//         <label>Featured Image (URL)</label>
//         <input
//           type="text"
//           value={featuredImage}
//           onChange={(e) => setFeaturedImage(e.target.value)}
//         />

//         {featuredImage && (
//           <img
//             src={featuredImage}
//             alt="Preview"
//             className={styles.imagePreview}
//           />
//         )}

//         {/* CATEGORY */}
//         <label>Category</label>
//         <select
//           value={categoryId}
//           onChange={(e) => setCategoryId(e.target.value)}
//         >
//           <option value="">-- No Category --</option>
//           {categories.map((cat) => (
//             <option key={cat.id} value={cat.id}>
//               {cat.name}
//             </option>
//           ))}
//         </select>

//         {/* CONTENT */}
//         <label>Content</label>
//         <JoditEditor
//           ref={editor}
//           value={content}
//           tabIndex={1}
//           onBlur={(newContent) => setContent(newContent)}
//           onChange={() => {}}
//           className={styles.quillEditor}
//         />

//         <button type="submit">Update Post</button>
//       </form>
//     </div>
//   );
// }

"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import styles from "./edit.module.scss";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

export default function EditPostPage() {
  const router = useRouter();
  const { id } = useParams();
  const editor = useRef(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  // IMAGE / GALLERY
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImage, setGalleryImage] = useState(null); // {id, url, filename,...}
  const [uploading, setUploading] = useState(false);

  // GALLERY MODAL
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [galleryPage, setGalleryPage] = useState(1);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);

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
  // LOAD CATEGORIES & TAGS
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
  // LOAD POST DATA
  // ==========================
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
        setGalleryImage(
          data.featured_image ? { url: data.featured_image } : null
        );
        setImagePreview(data.featured_image || "");
        const normalizedTags = Array.isArray(data.tags)
          ? data.tags
          : typeof data.tags === "string"
          ? data.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
              .map((t) => ({ id: t, name: t })) // buat objek dummy kalau id tidak tersedia
          : [];

        setSelectedTagIds(normalizedTags.map((t) => t.id));
      } catch (err) {
        console.error(err);
        alert("Gagal memuat data post");
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [id]);

  // ==========================
  // IMAGE HANDLER
  // ==========================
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
  // GALLERY MODAL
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
  // SUBMIT UPDATE
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalImageUrl = galleryImage?.url || null;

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
      featured_image: finalImageUrl,
    };

    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        alert(err.error || "Gagal update post");
        return;
      }

      // update tags
      if (selectedTagIds.length) {
        await fetch(`/api/posts/${id}/tags`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tagIds: selectedTagIds }),
        });
      }

      router.push("/admin/posts");
    } catch (err) {
      console.error(err);
      alert("Gagal update post");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.formContainer}>
      <h1>Edit Post</h1>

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

        {/* IMAGE */}
        <div style={{ margin: "1rem 0" }}>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          <button
            type="button"
            onClick={openGalleryModal}
            style={{ marginLeft: 8 }}
          >
            Choose from Gallery
          </button>
        </div>
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className={styles.previewImage}
          />
        )}
        {uploading && <p>Uploading image...</p>}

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

        {/* TAGS */}
        <div className={styles.tagBox}>
          <h3>Select Tags</h3>
          {tags.length ? (
            tags.map((tag) => (
              <label key={tag.id} className={styles.tagItem}>
                <input
                  type="checkbox"
                  value={tag.id}
                  checked={selectedTagIds.includes(tag.id)}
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

        <button type="submit">Update Post</button>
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
