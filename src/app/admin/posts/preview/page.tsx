"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMemo } from "react";
import type { PostVisibility } from "@/src/types/content";
import styles from "./PreviewPage.module.scss";

type PreviewData = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string | null;
  category_name: string;
  tags: string[];
  seo_title: string;
  meta_description: string;
  visibility: PostVisibility;
  template: string;
  status: string;
};

export default function PostPreviewPage() {
  const searchParams = useSearchParams();
  const draftKey = searchParams.get("draftKey");
  const preview = useMemo<PreviewData | null>(() => {
    if (!draftKey || typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(draftKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as PreviewData;
    } catch {
      return null;
    }
  }, [draftKey]);

  if (!preview) {
    return (
      <div className={styles.empty}>
        <h1>Preview not found</h1>
        <p>Draft preview data tidak tersedia atau sudah dibersihkan.</p>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.notice}>
        <span>Preview Mode</span>
        <Link href="/admin/posts">Back to editor</Link>
      </div>

      <article className={styles.article}>
        {preview.featured_image && (
          <div className={styles.featuredImage}>
            <Image
              src={preview.featured_image}
              alt={preview.title || "Preview image"}
              width={1600}
              height={900}
            />
          </div>
        )}

        <div className={styles.meta}>
          <span>{preview.category_name || "Uncategorized"}</span>
          <span>{preview.status}</span>
          <span>{preview.visibility}</span>
          {preview.template && <span>{preview.template}</span>}
        </div>

        <h1>{preview.title || "Untitled post"}</h1>

        {preview.excerpt && <p className={styles.excerpt}>{preview.excerpt}</p>}

        {preview.tags.length > 0 && (
          <div className={styles.tags}>
            {preview.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        <div
          className={styles.content}
          dangerouslySetInnerHTML={{ __html: preview.content || "" }}
        />

        {(preview.seo_title || preview.meta_description) && (
          <section className={styles.seoBox}>
            <h2>SEO Preview</h2>
            <strong>{preview.seo_title || preview.title}</strong>
            <p>{preview.meta_description || preview.excerpt}</p>
            <small>{`/posts/${preview.slug}`}</small>
          </section>
        )}
      </article>
    </main>
  );
}
