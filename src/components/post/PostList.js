// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostList.module.scss";

// export default function PostList({ apiEndpoint = "/api" }) {
//   const [categories, setCategories] = useState([]);
//   const [posts, setPosts] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // ================= Load categories =================
//   async function loadCategories() {
//     try {
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/categories`);
//       const data = await res.json();

//       const safeData = Array.isArray(data) ? data : [];
//       setCategories(safeData);

//       // pilih kategori pertama jika ada
//       if (safeData.length > 0) setSelectedCategory(safeData[0]?.id || null);
//     } catch (err) {
//       console.error("Gagal load categories:", err);
//       setCategories([]);
//     }
//   }

//   // ================= Load posts =================
//   async function loadPosts(categoryId) {
//     try {
//       setLoading(true);
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/posts`);
//       const data = await res.json();

//       const safeData = Array.isArray(data) ? data : [];

//       // Filter sesuai kategori
//       const filteredPosts = categoryId
//         ? safeData.filter((post) => post?.category_id === categoryId)
//         : safeData;

//       setPosts(filteredPosts);
//     } catch (err) {
//       console.error("Gagal load posts:", err);
//       setPosts([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadCategories();
//   }, []);

//   useEffect(() => {
//     if (selectedCategory !== null) loadPosts(selectedCategory);
//   }, [selectedCategory]);

//   return (
//     <section className={styles.postList}>
//       {/* Category Buttons */}
//       <div className={styles.categoryButtons}>
//         {categories.length > 0 ? (
//           categories.map((cat) => (
//             <button
//               key={cat.id}
//               className={selectedCategory === cat.id ? styles.active : ""}
//               onClick={() => setSelectedCategory(cat.id)}
//             >
//               {cat?.name || "Unnamed"}
//             </button>
//           ))
//         ) : (
//           <p className={styles.empty}>Tidak ada kategori.</p>
//         )}
//       </div>

//       {/* Posts */}
//       <div className={styles.cardsWrapper}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post.</p>
//         ) : (
//           posts.map((post) => {
//             const imageSrc =
//               post?.featured_image && post.featured_image.trim() !== ""
//                 ? post.featured_image
//                 : "/placeholder.jpg";

//             return (
//               <div key={post.id} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post?.title || "No title"}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>

//                 <div className={styles.content}>
//                   <h3>{post?.title || "Untitled Post"}</h3>

//                   <p className={styles.description}>
//                     {post?.content
//                       ? post.content.length > 150
//                         ? post.content.substring(0, 150) + "..."
//                         : post.content
//                       : "Tidak ada deskripsi"}
//                   </p>

//                   {/* PERBAIKAN LINK DETAIL */}
//                   <Link
//                     href={`/posts/${post?.id}`}
//                     className={styles.button}
//                   >
//                     Read More
//                   </Link>
//                 </div>
//               </div>
//             );
//           })
//         )}
//       </div>
//     </section>
//   );
// }

// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostList.module.scss";

// export default function PostList({ apiEndpoint = "/api" }) {
//   const [categories, setCategories] = useState([]);
//   const [posts, setPosts] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // ================= Load categories =================
//   async function loadCategories() {
//     try {
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/categories`);
//       const data = await res.json();

//       const safeData = Array.isArray(data) ? data : [];
//       setCategories(safeData);

//       // pilih kategori pertama jika ada
//       if (safeData.length > 0) setSelectedCategory(safeData[0]?.id || null);
//     } catch (err) {
//       console.error("Gagal load categories:", err);
//       setCategories([]);
//     }
//   }

//   // ================= Load posts =================
//   async function loadPosts(categoryId) {
//     try {
//       setLoading(true);
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/posts`);
//       const data = await res.json();

//       const safeData = Array.isArray(data) ? data : [];

//       // Filter sesuai kategori
//       const filteredPosts = categoryId
//         ? safeData.filter((post) => post?.category_id === categoryId)
//         : safeData;

//       setPosts(filteredPosts);
//     } catch (err) {
//       console.error("Gagal load posts:", err);
//       setPosts([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadCategories();
//   }, []);

//   useEffect(() => {
//     if (selectedCategory !== null) {
//       loadPosts(selectedCategory);
//       // Tambahkan console.log untuk cek kategori aktif
//       const activeCategory = categories.find(
//         (cat) => cat.id === selectedCategory
//       );
//       console.log("Kategori aktif:", activeCategory);
//     }
//   }, [selectedCategory, categories]);

//   return (
//     <section className={styles.postList}>
//       {/* Category Buttons */}
//       <div className={styles.categoryButtons}>
//         {categories.length > 0 ? (
//           categories.map((cat) => (
//             <button
//               key={cat.id}
//               className={selectedCategory === cat.id ? styles.active : ""}
//               onClick={() => {
//                 setSelectedCategory(cat.id);
//                 console.log("Klik kategori:", cat); // cek saat klik
//               }}
//             >
//               {cat?.name || "Unnamed"}
//             </button>
//           ))
//         ) : (
//           <p className={styles.empty}>Tidak ada kategori.</p>
//         )}
//       </div>

//       {/* Posts */}
//       <div className={styles.cardsWrapper}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post.</p>
//         ) : (
//           posts.map((post) => {
//             const imageSrc =
//               post?.featured_image && post.featured_image.trim() !== ""
//                 ? post.featured_image
//                 : "/placeholder.jpg";

//             return (
//               <div key={post.id} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post?.title || "No title"}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>
//                 <div className={styles.content}>
//                   <h3>{post?.title || "Untitled Post"}</h3>

//                   {/* Render HTML deskripsi */}
//                   {post?.content ? (
//                     <div
//                       className={styles.description}
//                       dangerouslySetInnerHTML={{
//                         __html:
//                           post.content.length > 150
//                             ? post.content.substring(0, 150) + "..."
//                             : post.content,
//                       }}
//                     />
//                   ) : (
//                     <p className={styles.description}>Tidak ada deskripsi</p>
//                   )}

//                   <Link href={`/posts/${post?.id}`} className={styles.button}>
//                     Read More
//                   </Link>
//                 </div>
//               </div>
//             );
//           })
//         )}
//       </div>
//     </section>
//   );
// }

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./PostList.module.scss";

export default function PostList({ posts = [], categories = [] }) {
  const [selectedCategory, setSelectedCategory] = useState(null);

  const filtered =
    selectedCategory === null
      ? posts
      : posts.filter((p) => p.category_id === selectedCategory);

  return (
    <section className={styles.postList}>
      <div className={styles.categoryButtons}>
        <button
          className={selectedCategory === null ? styles.active : ""}
          onClick={() => setSelectedCategory(null)}
        >
          All
        </button>

        <div className={styles.rightButtons}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={selectedCategory === cat.id ? styles.active : ""}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.cardsWrapper}>
        {filtered.map((post) => {
          const img = post.featured_image || "/placeholder.jpg";
          return (
            <div key={post.id} className={styles.card}>
              <div className={styles.imageWrapper}>
                <Image src={img} alt={post.title} fill />
              </div>
              <div className={styles.content}>
                <h3>{post.title}</h3>
                <Link href={`/posts/${post.id}`} className={styles.button}>
                  Read More
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}


// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostList.module.scss";

// export default function PostList({ apiEndpoint = "/api" }) {
//   const [categories, setCategories] = useState([]);
//   const [posts, setPosts] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // ================= Load categories =================
//   async function loadCategories() {
//     try {
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/categories`);
//       const data = await res.json();

//       const safeData = Array.isArray(data) ? data : [];
//       setCategories(safeData);

//       // Set default selectedCategory null → tampil semua post
//       setSelectedCategory(null);
//     } catch (err) {
//       console.error("Gagal load categories:", err);
//       setCategories([]);
//     }
//   }

//   // ================= Load posts =================
//   async function loadPosts(categoryId) {
//     try {
//       setLoading(true);
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/posts`);
//       const data = await res.json();

//       const safeData = Array.isArray(data) ? data : [];

//       const filteredPosts = categoryId
//         ? safeData.filter((post) => post?.category_id === categoryId)
//         : safeData; // jika null → tampil semua post

//       setPosts(filteredPosts);
//     } catch (err) {
//       console.error("Gagal load posts:", err);
//       setPosts([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadCategories();
//   }, []);

//   useEffect(() => {
//     loadPosts(selectedCategory);
//   }, [selectedCategory]);

//   return (
//     <section className={styles.postList}>
//       {/* Category Buttons */}
//       <div className={styles.categoryButtons}>
//         {/* BUTTON ALL di kiri */}
//         <button
//           className={selectedCategory === null ? styles.active : ""}
//           onClick={() => setSelectedCategory(null)}
//         >
//           All
//         </button>

//         {/* BUTTON KATEGORI di kanan */}
//         <div className={styles.rightButtons}>
//           {categories.map((cat) => (
//             <button
//               key={cat.id}
//               className={selectedCategory === cat.id ? styles.active : ""}
//               onClick={() => setSelectedCategory(cat.id)}
//             >
//               {cat?.name || "Unnamed"}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Posts */}
//       <div className={styles.cardsWrapper}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post.</p>
//         ) : (
//           posts.map((post) => {
//             const imageSrc =
//               post?.featured_image && post.featured_image.trim() !== ""
//                 ? post.featured_image
//                 : "/placeholder.jpg";

//             return (
//               <div key={post.id} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post?.title || "No title"}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>
//                 <div className={styles.content}>
//                   <h3>{post?.title || "Untitled Post"}</h3>

//                   {post?.content ? (
//                     <div
//                       className={styles.description}
//                       dangerouslySetInnerHTML={{
//                         __html:
//                           post.content.length > 150
//                             ? post.content.substring(0, 150) + "..."
//                             : post.content,
//                       }}
//                     />
//                   ) : (
//                     <p className={styles.description}>Tidak ada deskripsi</p>
//                   )}

//                   <Link href={`/posts/${post?.id}`} className={styles.button}>
//                     Read More
//                   </Link>
//                 </div>
//               </div>
//             );
//           })
//         )}
//       </div>
//     </section>
//   );
// }
