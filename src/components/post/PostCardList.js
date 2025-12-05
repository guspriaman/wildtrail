// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostList.module.scss";

// export default function PostCardList({ apiEndpoint = "/api" }) {
//   const [posts, setPosts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // ================ LOAD POSTS TANPA FILTER CATEGORY ================
//   async function loadPosts() {
//     try {
//       setLoading(true);

//       const endpoint = apiEndpoint?.trim() || "/api";
//       console.log("🔗 Fetching:", `${endpoint}/posts`);

//       const res = await fetch(`${endpoint}/posts`);

//       if (!res.ok) {
//         console.log("❌ Error status:", res.status);
//         setPosts([]);
//         return;
//       }

//       const data = await res.json();

//       // Pastikan data array
//       const safeData = Array.isArray(data) ? data : [];
//       console.log("📌 Posts loaded:", safeData);

//       setPosts(safeData);
//     } catch (err) {
//       console.error("❌ Gagal load posts:", err);
//       setPosts([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadPosts();
//   }, []);

//   return (
//     <section className={styles.postList}>
//       <div className={styles.cardsWrapper}>
//         {/* LOADING */}
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post.</p>
//         ) : (
//           posts.map((post, index) => {
//             console.log(`🧩 Render post index ${index}:`, post);

//             // ✨ Validasi null dengan aman
//             const id = post?.id || null;
//             const title = post?.title?.trim() || "Untitled Post";
//             const content = post?.content?.trim() || "";
//             const imageSrc =
//               post?.featured_image?.trim() || "/placeholder.jpg";

//             const shortDesc =
//               content.length > 150 ? content.substring(0, 150) + "..." : content;

//             return (
//               <div key={id ?? `post-${index}`} className={styles.card}>
//                 {/* GAMBAR */}
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={title}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>

//                 {/* ISI CARD */}
//                 <div className={styles.content}>
//                   <h3>{title}</h3>

//                   <p className={styles.description}>
//                     {shortDesc || "Tidak ada deskripsi"}
//                   </p>

//                   {/* Jika ID null → disable link */}
//                   {id ? (
//                     <Link href={`/posts/${id}`} className={styles.button}>
//                       Read More
//                     </Link>
//                   ) : (
//                     <span className={styles.disabledButton}>
//                       ID tidak tersedia
//                     </span>
//                   )}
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
// import styles from "./PostCardList.module.scss";

// export default function PostCardList({ apiEndpoint = "/api" }) {
//   const [posts, setPosts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // ================= LOAD POSTS =================
//   async function loadPosts() {
//     try {
//       setLoading(true);
//       const endpoint = apiEndpoint?.trim() || "/api";
//       console.log("🔗 Fetching:", `${endpoint}/posts`);

//       const res = await fetch(`${endpoint}/posts`);
//       if (!res.ok) {
//         console.error("❌ Error status:", res.status);
//         setPosts([]);
//         return;
//       }

//       const data = await res.json();
//       const safeData = Array.isArray(data) ? data : [];
//       console.log("📌 Posts loaded:", safeData);

//       setPosts(safeData);
//     } catch (err) {
//       console.error("❌ Gagal load posts:", err);
//       setPosts([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadPosts();
//   }, []);

//   return (
//     <section className={styles.postList}>
//       <div className={styles.cardsWrapper}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post.</p>
//         ) : (
//           posts.map((post, index) => {
//             console.log(`🧩 Render post index ${index}:`, post);

//             const id = post?.id || null;
//             const title = post?.title?.trim() || "Untitled Post";
//             const content = post?.content?.trim() || "";
//             const imageSrc = post?.featured_image?.trim() || "/placeholder.jpg";

//             // Ambil kategori
//             const categories = Array.isArray(post?.categories) ? post.categories : [];
//             const categoryNames = categories.map((cat) => cat.name).join(", ");

//             return (
//               <div key={id ?? `post-${index}`} className={styles.card}>
//                 {/* GAMBAR */}
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={title}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>

//                 {/* ISI CARD */}
//                 <div className={styles.content}>
//                   <h3>{title}</h3>

//                   {/* KATEGORI */}
//                   {categoryNames && (
//                     <p className={styles.categories}>Kategori: {categoryNames}</p>
//                   )}

//                   {/* DESKRIPSI */}
//                   {content ? (
//                     <div
//                       className={styles.description}
//                       dangerouslySetInnerHTML={{
//                         __html:
//                           content.length > 150
//                             ? content.substring(0, 150) + "..."
//                             : content,
//                       }}
//                     />
//                   ) : (
//                     <p className={styles.description}>Tidak ada deskripsi</p>
//                   )}

//                   {/* LINK POST */}
//                   {id ? (
//                     <Link href={`/posts/${id}`} className={styles.button}>
//                       Read More
//                     </Link>
//                   ) : (
//                     <span className={styles.disabledButton}>
//                       ID tidak tersedia
//                     </span>
//                   )}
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

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./PostCardList.module.scss";

export default function PostCardList({ apiEndpoint = "/api" }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= LOAD POSTS =================
  async function loadPosts() {
    try {
      setLoading(true);
      const endpoint = apiEndpoint?.trim() || "/api";
      console.log("🔗 Fetching:", `${endpoint}/posts`);

      const res = await fetch(`${endpoint}/posts`);
      if (!res.ok) {
        console.error("❌ Error status:", res.status);
        setPosts([]);
        return;
      }

      const data = await res.json();
      const safeData = Array.isArray(data) ? data : [];

      // Normalisasi kategori untuk setiap post
      const normalizedPosts = safeData.map((post) => {
        const categoryName =
          post.category_name ||
          post.category ||
          post.categoryTitle ||
          post.category_label ||
          "-";
        const categorySlug =
          post.category_slug ||
          post.categorySlug ||
          (categoryName !== "-"
            ? categoryName.toLowerCase().replace(/\s+/g, "-")
            : "");

        return {
          ...post,
          category_name: categoryName,
          category_slug: categorySlug,
        };
      });

      setPosts(normalizedPosts);
    } catch (err) {
      console.error("❌ Gagal load posts:", err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <section className={styles.postList}>
      <div className={styles.cardsWrapper}>
        {loading ? (
          <p className={styles.loading}>Memuat post...</p>
        ) : posts.length === 0 ? (
          <p className={styles.empty}>Tidak ada post.</p>
        ) : (
          posts.map((post, index) => {
            const id = post?.id || null;
            const title = post?.title?.trim() || "Untitled Post";
            const content = post?.content?.trim() || "";
            const imageSrc = post?.featured_image?.trim() || "/placeholder.jpg";

            return (
              <div key={id ?? `post-${index}`} className={styles.card}>
                {/* GAMBAR */}
                <div className={styles.imageWrapper}>
                  <Image
                    src={imageSrc}
                    alt={title}
                    fill
                    style={{ objectFit: "cover" }}
                    priority
                  />
                </div>

                {/* ISI CARD */}
                <div className={styles.content}>
                  {/* KATEGORI */}
                  {post.category_name && post.category_slug && (
                    <p className={styles.categories}>
                      {" "}
                      <Link
                        href={`/category/${post.category_slug}`}
                        className={styles.category}
                      >
                        {post.category_name}
                      </Link>
                    </p>
                  )}

                  <h3>{title}</h3>

                  {/* DESKRIPSI */}
                  {content ? (
                    <div
                      className={styles.description}
                      dangerouslySetInnerHTML={{
                        __html:
                          content.length > 150
                            ? content.substring(0, 150) + "..."
                            : content,
                      }}
                    />
                  ) : (
                    <p className={styles.description}>Tidak ada deskripsi</p>
                  )}

                  {/* LINK POST */}
                  {id ? (
                    <Link href={`/posts/${id}`} className={styles.button}>
                      Read More
                    </Link>
                  ) : (
                    <span className={styles.disabledButton}>
                      ID tidak tersedia
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
