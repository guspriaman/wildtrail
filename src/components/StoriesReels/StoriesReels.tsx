/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect } from "react";
import styles from "./StoriesReels.module.scss";
import type { PublishedStory } from "@/src/lib/public-content";

function normalizeEmbed(url?: string | null): string | null {
  if (!url) return null;

  if (url.includes("youtu")) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }

  if (url.includes("instagram.com")) {
    const match = url.match(/reel\/([^\/\?]+)/);
    if (match) return `https://www.instagram.com/reel/${match[1]}/embed`;
  }

  if (url.includes("tiktok.com/@")) return url;

  return null;
}

interface StoriesReelsProps {
  stories: PublishedStory[];
}

export default function StoriesReels({ stories }: StoriesReelsProps) {

  useEffect(() => {
    if (!document.getElementById("tiktok-embed")) {
      const script = document.createElement("script");
      script.src = "https://www.tiktok.com/embed.js";
      script.async = true;
      script.id = "tiktok-embed";
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    (window as unknown as { tiktokEmbedLoad?: () => void }).tiktokEmbedLoad?.();
  }, [stories]);

  if (!stories.length) return null;

  return (
    <section className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>Field Notes</span>
        <h2 className={styles.heading}>Reels from the trail</h2>
        <p className={styles.description}>
          Potongan visual pendek dari hutan, pantai, kabut puncak, dan lanskap
          terbuka yang bergerak lebih cepat dari artikel panjang.
        </p>
      </div>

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
                    <img
                      src={story.featured_media.url}
                      alt={story.title || "Story reel cover"}
                    />
                  ))}

                {story.type === "embed" &&
                  embed &&
                  (story.embed_url?.includes("tiktok") ? (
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
                <span>{story.title}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
