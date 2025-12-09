// "use client";

// import { useEffect, useState, useMemo } from "react";
// import Image from "next/image";
// import styles from "./TagSidebarPosts.module.scss";

// export default function TagSidebarPosts({ apiEndpoint = "/api" }) {
//   // STATES
//   const [tags, setTags] = useState([]);
//   const [posts, setPosts] = useState([]);
//   const [selectedTag, setSelectedTag] = useState(null);
//   const [searchTag, setSearchTag] = useState("");
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [loading, setLoading] = useState(true);

//   // PAGINATION
//   const [page, setPage] = useState(1);
//   const perPage = 10;

//   // ================= LOAD TAGS =================
//   async function loadTags() {
//     try {
//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/tags`);
//       const data = await res.json();
//       const safeData = Array.isArray(data?.data) ? data.data : [];

//       setTags(safeData);
//     } catch (err) {
//       console.error("❌ Gagal load tags:", err);
//       setTags([]);
//     }
//   }

//   // ================= LOAD POSTS =================
//   async function loadPosts(tagName = null) {
//     try {
//       setLoading(true);

//       const endpoint = apiEndpoint?.trim() || "/api";
//       const res = await fetch(`${endpoint}/posts`);
//       const data = await res.json();
//       const safeData = Array.isArray(data) ? data : [];

//       const filtered = tagName
//         ? safeData.filter((p) =>
//             (p.tags || "")
//               .split(",")
//               .map((t) => t.trim().toLowerCase())
//               .includes(tagName.toLowerCase())
//           )
//         : safeData;

//       setPosts(filtered);
//       setPage(1);
//     } catch (err) {
//       console.error("❌ Gagal load posts:", err);
//       setPosts([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadTags();
//     loadPosts(null);
//   }, []);

//   useEffect(() => {
//     loadPosts(selectedTag);
//   }, [selectedTag]);

//   // ================= FILTER TAGS UNTUK POPUP =================
//   const filteredTags = useMemo(() => {
//     return tags.filter((tag) =>
//       tag.name.toLowerCase().includes(searchTag.toLowerCase())
//     );
//   }, [searchTag, tags]);

//   // PAGINATION
//   const totalPages = Math.ceil(posts.length / perPage);
//   const paginatedPosts = posts.slice((page - 1) * perPage, page * perPage);

//   return (
//     <div className={styles.sidebarWrapper}>
//       {/* ================= SIDEBAR ================= */}
//       <aside className={styles.sidebar}>
//         <h3 className={styles.sidebarTitle}>Filter by Tags</h3>

//         {/* SEARCH FIELD */}
//         <div className={styles.searchContainer}>
//           <input
//             type="text"
//             placeholder="Search tags..."
//             className={styles.searchInput}
//             value={searchTag}
//             onChange={(e) => {
//               setSearchTag(e.target.value);
//               setShowDropdown(true);
//             }}
//             onFocus={() => setShowDropdown(true)}
//           />

//           {/* POPUP DROPDOWN TAGS */}
//           {showDropdown && (
//             <div className={styles.dropdown}>
//               <button
//                 className={styles.dropdownItem}
//                 onClick={() => {
//                   setSelectedTag(null);
//                   setShowDropdown(false);
//                   setSearchTag("");
//                 }}
//               >
//                 ➤ Show All Posts
//               </button>

//               {filteredTags.length === 0 && (
//                 <p className={styles.noTag}>Tidak ada tag ditemukan.</p>
//               )}

//               {filteredTags.map((tag) => (
//                 <button
//                   key={tag.id}
//                   className={styles.dropdownItem}
//                   onClick={() => {
//                     setSelectedTag(tag.name);
//                     setShowDropdown(false);
//                     setSearchTag(tag.name);
//                   }}
//                 >
//                   {tag.name}
//                 </button>
//               ))}
//             </div>
//           )}
//         </div>
//       </aside>

//       {/* ================= POSTS AREA ================= */}
//       <section className={styles.postArea}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : paginatedPosts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post.</p>
//         ) : (
//           paginatedPosts.map((post) => {
//             const imageSrc =
//               post.featured_image?.trim() !== ""
//                 ? post.featured_image
//                 : "/placeholder.jpg";

//             return (
//               <div key={post.id} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post.title}
//                     fill
//                     style={{ objectFit: "cover" }}
//                   />
//                 </div>

//                 <div className={styles.content}>
//                   <h3>{post.title}</h3>

//                   <div
//                     className={styles.description}
//                     dangerouslySetInnerHTML={{
//                       __html: post.content?.substring(0, 150) + "...",
//                     }}
//                   />

//                   <p className={styles.tags}>Tags: {post.tags}</p>

//                   <a href={`/posts/${post.id}`} className={styles.button}>
//                     Read More
//                   </a>
//                 </div>
//               </div>
//             );
//           })
//         )}

//         {/* PAGINATION */}
//         {totalPages > 1 && (
//           <div className={styles.pagination}>
//             <button
//               onClick={() => setPage((p) => Math.max(1, p - 1))}
//               disabled={page === 1}
//             >
//               Prev
//             </button>

//             <span>
//               Page {page} / {totalPages}
//             </span>

//             <button
//               onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//               disabled={page === totalPages}
//             >
//               Next
//             </button>
//           </div>
//         )}
//       </section>
//     </div>
//   );
// }

// "use client";

// import { useEffect, useState, useMemo } from "react";
// import Image from "next/image";
// import styles from "./TagSidebarPosts.module.scss";

// export default function TagSidebarPosts({ apiEndpoint = "/api" }) {
//   const [tags, setTags] = useState([]);
//   const [posts, setPosts] = useState([]);
//   const [selectedTag, setSelectedTag] = useState(null);
//   const [searchTag, setSearchTag] = useState("");
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [loading, setLoading] = useState(true);

//   const [page, setPage] = useState(1);
//   const perPage = 10;

//   async function loadTags() {
//     try {
//       const res = await fetch(`${apiEndpoint}/tags`);
//       const data = await res.json();
//       setTags(Array.isArray(data?.data) ? data.data : []);
//     } catch (err) {
//       console.error("Gagal load tags:", err);
//     }
//   }

//   async function loadPosts(tagName = null) {
//     try {
//       setLoading(true);
//       const res = await fetch(`${apiEndpoint}/posts`);
//       const data = await res.json();
//       const list = Array.isArray(data) ? data : [];

//       const filtered = tagName
//         ? list.filter((p) =>
//             (p.tags || "")
//               .toLowerCase()
//               .split(",")
//               .map((x) => x.trim())
//               .includes(tagName.toLowerCase())
//           )
//         : list;

//       setPosts(filtered);
//       setPage(1);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadTags();
//     loadPosts(null);
//   }, []);

//   useEffect(() => {
//     loadPosts(selectedTag);
//   }, [selectedTag]);

//   const filteredTags = useMemo(
//     () =>
//       tags.filter((t) =>
//         t.name.toLowerCase().includes(searchTag.toLowerCase())
//       ),
//     [searchTag, tags]
//   );

//   const totalPages = Math.ceil(posts.length / perPage);
//   const paginatedPosts = posts.slice((page - 1) * perPage, page * perPage);

//   return (
//     <div className={styles.wrapper}>
//       {/* ================= SEARCH BAR DI ATAS ================= */}
//       <div className={styles.searchBar}>
//         <input
//           type="text"
//           placeholder="Cari tags..."
//           className={styles.searchInput}
//           value={searchTag}
//           onChange={(e) => {
//             setSearchTag(e.target.value);
//             setShowDropdown(true);
//           }}
//           onFocus={() => setShowDropdown(true)}
//         />

//         {showDropdown && (
//           <div className={styles.dropdown}>
//             <button
//               className={styles.dropdownItem}
//               onClick={() => {
//                 setSelectedTag(null);
//                 setSearchTag("");
//                 setShowDropdown(false);
//               }}
//             >
//               ➤ Tampilkan Semua Post
//             </button>

//             {filteredTags.length === 0 && (
//               <p className={styles.noTag}>Tag tidak ditemukan.</p>
//             )}

//             {filteredTags.map((tag) => (
//               <button
//                 key={tag.id}
//                 className={styles.dropdownItem}
//                 onClick={() => {
//                   setSelectedTag(tag.name);
//                   setSearchTag(tag.name);
//                   setShowDropdown(false);
//                 }}
//               >
//                 {tag.name}
//               </button>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* ================= DAFTAR POST ================= */}
//       <section className={styles.postArea}>
//         {loading ? (
//           <p className={styles.loading}>Memuat post...</p>
//         ) : paginatedPosts.length === 0 ? (
//           <p className={styles.empty}>Tidak ada post ditemukan.</p>
//         ) : (
//           paginatedPosts.map((post) => {
//             const imageSrc =
//               post.featured_image?.trim() !== ""
//                 ? post.featured_image
//                 : "/placeholder.jpg";

//             return (
//               <div key={post.id} className={styles.card}>
//                 <div className={styles.imageWrapper}>
//                   <Image
//                     src={imageSrc}
//                     alt={post.title}
//                     fill
//                     style={{ objectFit: "cover" }}
//                   />
//                 </div>

//                 <div className={styles.content}>
//                   {/* <h3>{post.title}</h3>

//                   <div
//                     className={styles.description}
//                     dangerouslySetInnerHTML={{
//                       __html: post.content?.substring(0, 150) + "...",
//                     }}
//                   /> */}
//                   <h3 className={styles.title}>{post.title}</h3>

//                   <div
//                     className={styles.desc}
//                     dangerouslySetInnerHTML={{
//                       __html: post.content?.substring(0, 150) + "...",
//                     }}
//                   />

//                   {/* <p className={styles.tags}>Tags: {post.tags}</p> */}

//                   <a href={`/posts/${post.id}`} className={styles.button}>
//                     Read More
//                   </a>
//                 </div>
//               </div>
//             );
//           })
//         )}

//         {totalPages > 1 && (
//           <div className={styles.pagination}>
//             <button onClick={() => setPage((p) => Math.max(1, p - 1))}>
//               Prev
//             </button>

//             <span>
//               Page {page} / {totalPages}
//             </span>

//             <button onClick={() => setPage((p) => p + 1)}>Next</button>
//           </div>
//         )}
//       </section>
//     </div>
//   );
// }




"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import styles from "./TagSidebarPosts.module.scss";

export default function TagSidebarPosts({ posts = [], tags = [] }) {
  const [selectedTag, setSelectedTag] = useState(null);
  const [searchTag, setSearchTag] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [page, setPage] = useState(1);

  const perPage = 10;

  // ================= FILTER POSTS BY TAG =================
  const filteredPosts = useMemo(() => {
    if (!selectedTag) return posts;

    return posts.filter((p) =>
      (p.tags || "")
        .toLowerCase()
        .split(",")
        .map((x) => x.trim())
        .includes(selectedTag.toLowerCase())
    );
  }, [posts, selectedTag]);

  // ================= FILTER TAGS BY SEARCH =================
  const filteredTags = useMemo(() => {
    return tags.filter((t) =>
      t.name.toLowerCase().includes(searchTag.toLowerCase())
    );
  }, [searchTag, tags]);

  // ================= PAGINATION =================
  const totalPages = Math.ceil(filteredPosts.length / perPage);
  const paginatedPosts = filteredPosts.slice((page - 1) * perPage, page * perPage);

  return (
    <div className={styles.wrapper}>
      {/* SEARCH BAR */}
      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="Cari tags..."
          className={styles.searchInput}
          value={searchTag}
          onChange={(e) => {
            setSearchTag(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
        />

        {showDropdown && (
          <div className={styles.dropdown}>
            <button
              className={styles.dropdownItem}
              onClick={() => {
                setSelectedTag(null);
                setSearchTag("");
                setShowDropdown(false);
                setPage(1);
              }}
            >
              ➤ Tampilkan Semua Post
            </button>

            {filteredTags.length === 0 && (
              <p className={styles.noTag}>Tag tidak ditemukan.</p>
            )}

            {filteredTags.map((tag) => (
              <button
                key={tag.id}
                className={styles.dropdownItem}
                onClick={() => {
                  setSelectedTag(tag.name);
                  setSearchTag(tag.name);
                  setShowDropdown(false);
                  setPage(1);
                }}
              >
                {tag.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* POST LIST */}
      <section className={styles.postArea}>
        {paginatedPosts.length === 0 ? (
          <p className={styles.empty}>Tidak ada post ditemukan.</p>
        ) : (
          paginatedPosts.map((post) => {
            const imageSrc =
              post.featured_image?.trim() !== ""
                ? post.featured_image
                : "/placeholder.jpg";

            return (
              <div key={post.id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <Image
                    src={imageSrc}
                    alt={post.title}
                    fill
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div className={styles.content}>
                  <h3 className={styles.title}>{post.title}</h3>

                  <div
                    className={styles.desc}
                    dangerouslySetInnerHTML={{
                      __html: post.content?.substring(0, 150) + "...",
                    }}
                  />

                  <a href={`/posts/${post.id}`} className={styles.button}>
                    Read More
                  </a>
                </div>
              </div>
            );
          })
        )}

        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Prev
            </button>

            <span>
              Page {page} / {totalPages}
            </span>

            <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}>
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
