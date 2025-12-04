// "use client";

// import { useState, useRef, useEffect } from "react";
// import { useRouter } from "next/navigation";

// import styles from "./create.module.scss";

// import dynamic from "next/dynamic";

// const JoditEditor = dynamic(() => import("jodit-react"), {
//   ssr: false,
// });

// export default function CreatePostPage() {
//   const router = useRouter();
//   const editor = useRef(null);

//   const [title, setTitle] = useState("");
//   const [slug, setSlug] = useState("");
//   const [categoryId, setCategoryId] = useState("");
//   const [content, setContent] = useState("");
//   const [categories, setCategories] = useState([]);

//   const [image, setImage] = useState(null);
//   const [imagePreview, setImagePreview] = useState("");
//   const [imageUrl, setImageUrl] = useState("");

//   // ==========================
//   // LOAD CATEGORIES
//   // ==========================
//   useEffect(() => {
//     fetch("/api/categories")
//       .then((res) => res.json())
//       .then((data) => setCategories(data))
//       .catch(() => alert("Gagal mengambil kategori"));
//   }, []);

//   // ==========================
//   // SLUG GENERATOR
//   // ==========================
//   function generateSlug(text) {
//     return text
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, "-")
//       .replace(/^-+|-+$/g, "");
//   }

//   // ==========================
//   // UPLOAD IMAGE
//   // ==========================
//   async function handleImageUpload(file) {
//     const formData = new FormData();
//     formData.append("image", file);

//     const res = await fetch("/api/upload", {
//       method: "POST",
//       body: formData,
//     });

//     const result = await res.json();

//     if (result.url) {
//       setImageUrl(result.url); // Simpan URL
//     } else {
//       alert("Upload gagal");
//     }
//   }

//   function handleImageChange(e) {
//     const file = e.target.files[0];
//     if (!file) return;

//     setImage(file);
//     setImagePreview(URL.createObjectURL(file));

//     handleImageUpload(file); // upload langsung
//   }

//   // ==========================
//   // SUBMIT POST
//   // ==========================
//   async function handleSubmit(e) {
//     e.preventDefault();

//     if (!title || !slug || !content) {
//       alert("Judul, slug, dan content wajib diisi");
//       return;
//     }

//     const payload = {
//       title,
//       slug,
//       category_id: categoryId,
//       content,
//       featured_image: imageUrl, // simpan URL upload
//     };

//     const res = await fetch("/api/posts", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     const result = await res.json();

//     if (result.error) {
//       alert(result.error);
//       return;
//     }

//     router.push("/admin/posts");
//   }

//   return (
//     <div className={styles.formContainer}>
//       <h1>Create New Post</h1>

//       <form onSubmit={handleSubmit}>

//         {/* TITLE */}
//         <input
//           type="text"
//           placeholder="Post Title"
//           value={title}
//           onChange={(e) => {
//             setTitle(e.target.value);
//             setSlug(generateSlug(e.target.value));
//           }}
//           required
//         />

//         {/* SLUG */}
//         <input
//           type="text"
//           placeholder="Slug"
//           value={slug}
//           onChange={(e) => setSlug(e.target.value)}
//           required
//         />

//         {/* IMAGE UPLOAD */}
//         <input type="file" accept="image/*" onChange={handleImageChange} />

//         {/* PREVIEW */}
//         {imagePreview && (
//           <img src={imagePreview} alt="Preview" className={styles.previewImage} />
//         )}

//         {/* CATEGORY */}
//         <select
//           value={categoryId}
//           onChange={(e) => setCategoryId(e.target.value)}
//         >
//           <option value="">-- Select Category --</option>
//           {categories.map((cat) => (
//             <option key={cat.id} value={cat.id}>
//               {cat.name}
//             </option>
//           ))}
//         </select>

//         {/* CONTENT */}
//         <div className={styles.editorWrapper}>
//           <JoditEditor
//             ref={editor}
//             value={content}
//             tabIndex={1}
//             onChange={(newContent) => setContent(newContent)}
//           />
//         </div>

//         <button type="submit">Create Post</button>

//       </form>
//     </div>
//   );
// }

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

  // TAG STATE
  const [tags, setTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  // IMAGE
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // ==========================
  // LOAD CATEGORIES & TAGS
  // ==========================
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {
        alert("Gagal mengambil kategori");
        setCategories([]);
      });

    // Ambil tags — API mungkin mengembalikan array langsung
    // atau objek paginasi: { data: [...], pagination: {...} }
    fetch("/api/tags")
      .then((res) => res.json())
      .then((data) => {
        // debug: uncomment bila perlu
        // console.log("RAW /api/tags response:", data);

        if (Array.isArray(data)) {
          setTags(data);
        } else if (data && Array.isArray(data.data)) {
          setTags(data.data);
        } else if (data && Array.isArray(data.tags)) {
          // fallback: some endpoints return { tags: [...] }
          setTags(data.tags);
        } else {
          // unknown shape — try to coerce
          setTags([]);
          console.warn("Unexpected /api/tags response shape:", data);
        }
      })
      .catch((err) => {
        console.error("Gagal mengambil tags:", err);
        setTags([]);
      });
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
      setImageUrl(result.url);
    } else {
      alert("Upload gagal");
    }
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    setImagePreview(URL.createObjectURL(file));

    handleImageUpload(file);
  }

  // ===================================
  // CREATE POST + ASSIGN TAGS (many-to-many)
  // ===================================
  async function handleSubmit(e) {
    e.preventDefault();

    if (!title || !slug || !content) {
      alert("Judul, slug, dan content wajib diisi");
      return;
    }

    // 1. CREATE POST
    const payload = {
      title,
      slug,
      category_id: categoryId || null,
      content,
      featured_image: imageUrl || null,
    };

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
    console.log("CREATE POST RESPONSE:", data);
    alert(JSON.stringify(data, null, 2));

    // postId can be various keys depending on API implementation
    const postId = data.id ?? data.insertId ?? data.postId ?? null;

    if (!postId) {
      console.error("Tidak menemukan postId dari response:", data);
      alert("Gagal menentukan ID post setelah membuat");
      return;
    }

    // 2. ASSIGN TAGS (code yang diminta)
    try {
      const assignRes = await fetch(`/api/posts/${postId}/tags`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tagIds: selectedTagIds }),
      });

      if (!assignRes.ok) {
        const err = await assignRes.json().catch(() => ({}));
        console.error("Gagal assign tags:", err);
        alert("Post dibuat, tapi gagal assign tags");
      }
    } catch (err) {
      console.error("Error assign tags:", err);
      alert("Post dibuat, tapi terjadi error saat assign tags");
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
          <img
            src={imagePreview}
            alt="Preview"
            className={styles.previewImage}
          />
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

        {/* TAG SELECTOR (MULTI CHECKBOX) */}
        <div className={styles.tagBox}>
          <h3>Select Tags</h3>

          {Array.isArray(tags) && tags.length > 0 ? (
            tags.map((tag) => (
              <label key={tag.id} className={styles.tagItem}>
                <input
                  type="checkbox"
                  value={tag.id}
                  onChange={(e) => {
                    const tagId = Number(e.target.value);
                    if (e.target.checked) {
                      setSelectedTagIds((prev) =>
                        Array.from(new Set([...prev, tagId]))
                      );
                    } else {
                      setSelectedTagIds((prev) =>
                        prev.filter((id) => id !== tagId)
                      );
                    }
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

        <button type="submit">Create Post</button>
      </form>
    </div>
  );
}
