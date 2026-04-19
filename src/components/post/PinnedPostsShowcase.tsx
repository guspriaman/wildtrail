/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import styles from "./PinnedPostsShowcase.module.scss";
import type { PinnedPostRecord } from "@/src/types/content";

function resolveMedia(src?: string | null): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function getExcerpt(post: PinnedPostRecord): string {
  const source = post.excerpt?.trim() || stripHtml(post.content || "");
  return source.length > 90 ? `${source.slice(0, 90)}...` : source;
}

interface PinnedPostsShowcaseProps {
  items: PinnedPostRecord[];
}

export default function PinnedPostsShowcase({
  items,
}: PinnedPostsShowcaseProps) {

  const videos = useMemo(
    () => items.filter((item) => item.media_type === "video").sort((a, b) => a.sort_order - b.sort_order),
    [items]
  );
  const images = useMemo(
    () => items.filter((item) => item.media_type === "image").sort((a, b) => a.sort_order - b.sort_order),
    [items]
  );
  const topVideo = videos[0] ?? null;
  const bottomVideo = videos[1] ?? null;
  const topImage = images[0] ?? null;
  const middleImages = images.slice(1, 4);
  const bottomImage = images[4] ?? null;

  if (!videos.length && !images.length) {
    return null;
  }

  function renderImageCard(post: PinnedPostRecord) {
    return (
      <Link key={`image-${post.pin_id}`} href={`/posts/${post.id}`} className={styles.imageCard}>
        <div className={styles.imageMedia}>
          <img src={resolveMedia(post.featured_image)} alt={post.title} />
        </div>
        <div className={styles.overlay}>
          <div className={styles.copy}>
            <strong>{post.title}</strong>
            <p>{getExcerpt(post)}</p>
          </div>
          <span className={styles.arrow}>
            <FiArrowRight />
          </span>
        </div>
      </Link>
    );
  }

  function renderVideoCard(post: PinnedPostRecord) {
    return (
      <Link key={`video-${post.pin_id}`} href={`/posts/${post.id}`} className={styles.videoCard}>
        <div className={styles.videoMedia}>
          <video
            src={resolveMedia(post.media_url)}
            muted
            playsInline
            loop
            autoPlay
          />
        </div>
        <div className={styles.overlay}>
          <div className={styles.copy}>
            <strong>{post.title}</strong>
            <p>{getExcerpt(post)}</p>
          </div>
          <span className={styles.arrow}>
            <FiArrowRight />
          </span>
        </div>
      </Link>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Featured Routes</span>
          <h2>Trail map highlights</h2>
          <p>
            Kurasi visual utama dari puncak berkabut, teluk tenang, jalur hutan,
            dan lanskap alam yang paling menonjol minggu ini.
          </p>
        </div>
      </div>

      <div className={styles.stack}>
        {topVideo || topImage ? (
          <div className={styles.rowTwo}>
            {topVideo ? renderVideoCard(topVideo) : <div className={styles.placeholderCard} />}
            {topImage ? renderImageCard(topImage) : <div className={styles.placeholderCard} />}
          </div>
        ) : null}

        {middleImages.length ? (
          <div className={styles.rowThree}>
            {middleImages.map((post) => renderImageCard(post))}
          </div>
        ) : null}

        {bottomImage || bottomVideo ? (
          <div className={styles.rowBottom}>
            {bottomImage ? renderImageCard(bottomImage) : <div className={styles.placeholderCard} />}
            {bottomVideo ? renderVideoCard(bottomVideo) : <div className={styles.placeholderCard} />}
          </div>
        ) : null}
      </div>
    </section>
  );
}
