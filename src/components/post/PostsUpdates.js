// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostList.module.scss";

// export default function PostsUpdates({ apiEndpoint = "/api" }) {
//   const [posts, setPosts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // ================= Load posts =================
//   async function loadPosts() {
//     try {
//       setLoading(true);
//       const endpoint = apiEndpoint?.trim() || "/api";
//       console.log("🔗 Fetching posts from:", `${endpoint}/posts`);

//       const res = await fetch(`${endpoint}/posts`);
//       if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

//       const data = await res.json();
//       const safeData = Array.isArray(data) ? data : [];
//       console.log("🔹 Data mentah dari API:", safeData);

//       // NORMALISASI post → pastikan ada slug, title, dan category
//       const normalizedPosts = safeData.map((post) => {
//         const categoryName =
//           post.category_name ||
//           post.category ||
//           post.categoryTitle ||
//           post.category_label ||
//           "";
//         const categorySlug =
//           post.category_slug ||
//           post.categorySlug ||
//           (categoryName ? categoryName.toLowerCase().replace(/\s+/g, "-") : "");

//         return {
//           ...post,
//           title: post.title?.trim() || "Untitled Post",
//           slug: post.slug?.toLowerCase() || "",
//           category_name: categoryName,
//           category_slug: categorySlug,
//         };
//       });
//       console.log("🔹 Data setelah normalisasi:", normalizedPosts);

//       // FILTER post "updates"
//       const filteredPosts = normalizedPosts.filter((post) => {
//         // 1️⃣ Cek kategori dulu
//         if (
//           post.category_slug === "updates" ||
//           post.category_name.toLowerCase() === "updates"
//         ) {
//           return true;
//         }

//         // 2️⃣ Fallback cek slug atau title
//         if (
//           post.slug.includes("updates") ||
//           post.title.toLowerCase().includes("updates")
//         ) {
//           return true;
//         }

//         return false;
//       });
//       console.log('🔹 Hasil filter "updates":', filteredPosts);

//       setPosts(filteredPosts);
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
//       {/* Judul */}
//       <h2 className={styles.sectionTitle}>Updates</h2>

//       {/* Posts */}
//       <div className={styles.cardsWrapper}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post "updates".</p>
//         ) : (
//           posts.map((post, idx) => {
//             const imageSrc =
//               post.featured_image && post.featured_image.trim() !== ""
//                 ? post.featured_image
//                 : "/placeholder.jpg";

//             return (
//               <div key={post.id || idx} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post.title}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>
//                 <div className={styles.content}>
//                   <h3>{post.title}</h3>

//                   {post.content ? (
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

//                   <Link href={`/posts/${post.id}`} className={styles.button}>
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

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./PostsUpdates.module.scss";

export default function PostsUpdates({ apiEndpoint = "/api" }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const categoryTarget = "updates"; // kategori yang ingin difilter

  async function loadPosts() {
    try {
      setLoading(true);
      const endpoint = apiEndpoint?.trim() || "/api";

      const res = await fetch(`${endpoint}/posts`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      const safeData = Array.isArray(data) ? data : [];

      const normalizedPosts = safeData.map((post) => {
        const categoryName =
          post.category_name ||
          post.category ||
          post.categoryTitle ||
          post.category_label ||
          "";

        const categorySlug =
          post.category_slug ||
          post.categorySlug ||
          (categoryName
            ? categoryName.toLowerCase().replace(/\s+/g, "-")
            : "");

        return {
          ...post,
          title: post.title?.trim() || "Untitled Post",
          slug: post.slug?.toLowerCase() || "",
          category_name: categoryName,
          category_slug: categorySlug,
        };
      });

      // Filter berdasarkan kategori
      const filteredPosts = normalizedPosts.filter((post) => {
        if (
          post.category_slug === categoryTarget ||
          post.category_name.toLowerCase() === categoryTarget
        ) {
          return true;
        }

        // fallback berdasarkan slug atau title
        if (
          post.slug.includes(categoryTarget) ||
          post.title.toLowerCase().includes(categoryTarget)
        ) {
          return true;
        }

        return false;
      });

      setPosts(filteredPosts);
    } catch (err) {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  // Gunakan nama kategori asli sebagai judul (jika ada)
  const dynamicTitle =
    posts[0]?.category_name ||
    posts[0]?.categorySlug ||
    posts[0]?.category ||
    "Updates";

  return (
    <section className={styles.postsUpdates}>
      <h2 className={styles.title}>{dynamicTitle}</h2>

      <div className={styles.cardsWrapper}>
        {loading ? (
          <p className={styles.status}>Memuat post...</p>
        ) : posts.length === 0 ? (
          <p className={styles.status}>Tidak ada post untuk kategori ini.</p>
        ) : (
          posts.map((post, idx) => {
            const imageSrc =
              post.featured_image?.trim() !== "" && post.featured_image
                ? post.featured_image
                : "/placeholder.jpg";

            return (
              <div key={post.id || idx} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <Image
                    src={imageSrc}
                    alt={post.title}
                    fill
                    style={{ objectFit: "cover" }}
                    priority
                  />
                </div>

                <div className={styles.content}>
                  <h3>{post.title}</h3>

                  {post.content ? (
                    <div
                      className={styles.description}
                      dangerouslySetInnerHTML={{
                        __html:
                          post.content.length > 150
                            ? post.content.substring(0, 150) + "..."
                            : post.content,
                      }}
                    />
                  ) : (
                    <p className={styles.description}>Tidak ada deskripsi.</p>
                  )}

                  <Link href={`/posts/${post.id}`} className={styles.button}>
                    Read More
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}


// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import styles from "./PostList.module.scss";

// export default function PostsUpdates({ apiEndpoint = "/api" }) {
//   const [posts, setPosts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   async function loadPosts() {
//     try {
//       setLoading(true);
//       const endpoint = apiEndpoint?.trim() || "/api";
//       console.log("🔗 Fetching posts from:", `${endpoint}/posts`);

//       const res = await fetch(`${endpoint}/posts`);
//       if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

//       const data = await res.json();
//       const safeData = Array.isArray(data) ? data : [];
//       console.log("🔹 Data mentah dari API:", safeData);

//       const normalizedPosts = safeData.map((post) => {
//         const categoryName =
//           post.category_name ||
//           post.category ||
//           post.categoryTitle ||
//           post.category_label ||
//           "";

//         const categorySlug =
//           post.category_slug ||
//           post.categorySlug ||
//           (categoryName ? categoryName.toLowerCase().replace(/\s+/g, "-") : "");

//         const tagsArray = post.tags
//           ? post.tags.split(",").map((t) => t.trim().toLowerCase())
//           : [];

//         return {
//           ...post,
//           title: post.title?.trim() || "Untitled Post",
//           slug: post.slug?.toLowerCase() || "",
//           category_name: categoryName,
//           category_slug: categorySlug,
//           tagsArray,
//         };
//       });

//       console.log("🔹 Data setelah normalisasi:", normalizedPosts);

//       const filteredPosts = normalizedPosts.filter((post) => {
//         const inCategory = post.category_slug === "updates" || post.category_name.toLowerCase() === "updates";
//         const inSlugOrTitle = post.slug.includes("updates") || post.title.toLowerCase().includes("updates");
//         const inTags = post.tagsArray.includes("updates");

//         return inCategory || inSlugOrTitle || inTags;
//       });

//       console.log('🔹 Hasil filter "updates":', filteredPosts);

//       setPosts(filteredPosts);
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
//       <h2 className={styles.sectionTitle}>Updates</h2>

//       <div className={styles.cardsWrapper}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : posts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post "updates".</p>
//         ) : (
//           posts.map((post, idx) => {
//             const imageSrc = post.featured_image?.trim() || "/placeholder.jpg";

//             return (
//               <div key={post.id || idx} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post.title}
//                     fill
//                     style={{ objectFit: "cover" }}
//                     priority
//                   />
//                 </div>
//                 <div className={styles.content}>
//                   <h3>{post.title}</h3>

//                   {post.content ? (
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

//                   <Link href={`/posts/${post.id}`} className={styles.button}>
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
