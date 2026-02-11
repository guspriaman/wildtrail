// "use client";

// import { useEffect, useState } from "react";
// import styles from "./storiesReels.module.scss";

// /* =============================
//    EMBED NORMALIZER
// ============================= */
// function normalizeEmbed(url) {
//   if (!url) return null;

//   // YOUTUBE
//   if (url.includes("youtu")) {
//     const match = url.match(
//       /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
//     );

//     if (match && match[1]) {
//       return `https://www.youtube.com/embed/${match[1]}`;
//     }
//   }

//   // INSTAGRAM
//   if (url.includes("instagram.com")) {
//     const m = url.match(/reel\/([^\/\?]+)/);
//     if (m) return `https://www.instagram.com/reel/${m[1]}/embed`;
//   }

//   // TIKTOK — ONLY ACCEPT FULL URL
//   if (url.includes("tiktok.com/@")) {
//     return url;
//   }

//   // SHORTLINK → BLOCK
//   if (url.includes("vt.tiktok.com")) {
//     console.warn("TikTok shortlink detected:", url);
//     return null;
//   }

//   return url;
// }

// export default function StoriesReels() {
//   const [stories, setStories] = useState([]);

//   /* =============================
//      LOAD TIKTOK SCRIPT
//   ============================= */
//   useEffect(() => {
//     if (!document.getElementById("tiktok-embed")) {
//       const s = document.createElement("script");
//       s.src = "https://www.tiktok.com/embed.js";
//       s.async = true;
//       s.id = "tiktok-embed";
//       document.body.appendChild(s);
//     }
//   }, []);

//   /* =============================
//      FETCH STORIES
//   ============================= */
//   useEffect(() => {
//     fetch("/api/stories/published")
//       .then((res) => res.json())
//       .then(setStories)
//       .catch(console.error);
//   }, []);

//   useEffect(() => {
//     if (window.tiktokEmbedLoad) {
//       window.tiktokEmbedLoad();
//     }
//   }, [stories]);

//   if (!stories.length) return null;

//   return (
//     <div className={styles.wrapper}>
//       <div className={styles.track}>
//         {stories.map((story) => {
//           const embed = normalizeEmbed(story.embed_url);

//           return (
//             <div key={story.id} className={styles.card}>
//               {/* ================= MEDIA ================= */}
//               {story.type === "media" &&
//                 story.featured_media?.url &&
//                 (story.featured_media.type === "video" ? (
//                   <video
//                     src={story.featured_media.url}
//                     muted
//                     loop
//                     autoPlay
//                     playsInline
//                   />
//                 ) : (
//                   <img src={story.featured_media.url} alt={story.title || ""} />
//                 ))}

//               {/* ================= EMBED ================= */}
//               {story.type === "embed" &&
//                 embed &&
//                 (story.embed_url.includes("tiktok") ? (
//                   <blockquote
//                     className="tiktok-embed"
//                     cite={story.embed_url}
//                     style={{ maxWidth: 325, minWidth: 325 }}
//                   >
//                     <a href={story.embed_url}></a>
//                   </blockquote>
//                 ) : (
//                   <iframe
//                     src={embed}
//                     allow="autoplay; encrypted-media; fullscreen"
//                     allowFullScreen
//                     loading="lazy"
//                   />
//                 ))}

//               {/* ================= FALLBACK ================= */}
//               {!story.featured_media && !embed && (
//                 <div className={styles.empty}>No content</div>
//               )}
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import styles from "./storiesReels.module.scss";

/* =============================
   EMBED NORMALIZER
============================= */

function normalizeEmbed(url) {
  if (!url) return null;

  if (url.includes("youtu")) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }

  if (url.includes("instagram.com")) {
    const m = url.match(/reel\/([^\/\?]+)/);
    if (m) return `https://www.instagram.com/reel/${m[1]}/embed`;
  }

  if (url.includes("tiktok.com/@")) return url;

  return null;
}

export default function StoriesReels() {
  const [stories, setStories] = useState([]);

  /* TikTok loader */
  useEffect(() => {
    if (!document.getElementById("tiktok-embed")) {
      const s = document.createElement("script");
      s.src = "https://www.tiktok.com/embed.js";
      s.async = true;
      s.id = "tiktok-embed";
      document.body.appendChild(s);
    }
  }, []);

  useEffect(() => {
    fetch("/api/stories/published")
      .then((r) => r.json())
      .then(setStories);
  }, []);

  useEffect(() => {
    window.tiktokEmbedLoad?.();
  }, [stories]);

  if (!stories.length) return null;

  return (
    <section className={styles.wrapper}>
      <h2 className={styles.heading}>Latest Stories</h2>

      <div className={styles.track}>
        {stories.map((story) => {
          const embed = normalizeEmbed(story.embed_url);

          return (
            <article key={story.id} className={styles.card}>
              <div className={styles.media}>
                {story.type === "media" &&
                  story.featured_media?.url &&
                  (story.featured_media.type === "video" ? (
                    <video
                      src={story.featured_media.url}
                      muted
                      loop
                      autoPlay
                      playsInline
                    />
                  ) : (
                    <img src={story.featured_media.url} />
                  ))}

                {story.type === "embed" &&
                  embed &&
                  (story.embed_url.includes("tiktok") ? (
                    <blockquote
                      className="tiktok-embed"
                      cite={story.embed_url}
                    >
                      <a href={story.embed_url}></a>
                    </blockquote>
                  ) : (
                    <iframe
                      src={embed}
                      allow="autoplay; encrypted-media; fullscreen"
                    />
                  ))}
              </div>

              <div className={styles.caption}>
                {/* <span>{story.title}</span> */}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
