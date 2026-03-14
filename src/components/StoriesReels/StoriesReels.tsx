/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import styles from "./StoriesReels.module.scss";
import type { StoryRecord } from "@/src/types/content";

type StoryMedia = {
  url: string;
  type?: string | null;
};

type PublishedStory = StoryRecord & {
  featured_media?: StoryMedia | null;
};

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

export default function StoriesReels() {
  const [stories, setStories] = useState<PublishedStory[]>([]);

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
    fetch("/api/stories/published")
      .then((response) => response.json())
      .then((data: PublishedStory[]) =>
        setStories(Array.isArray(data) ? data : [])
      );
  }, []);

  useEffect(() => {
    (window as unknown as { tiktokEmbedLoad?: () => void }).tiktokEmbedLoad?.();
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

              <div className={styles.caption}></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
