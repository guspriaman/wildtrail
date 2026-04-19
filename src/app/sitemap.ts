import type { MetadataRoute } from "next";
import { db, ensurePostSchema } from "@/src/lib/db";
import { SITE_URL, absoluteUrl } from "@/src/lib/seo";

interface SlugRow {
  id?: number;
  slug: string;
  updated_at?: string;
  created_at?: string;
  publish_at?: string | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: absoluteUrl("/posts"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/category"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/tags"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  try {
    await ensurePostSchema();

    const [postRows] = await db.query<SlugRow[]>(
      `
      SELECT id, slug, updated_at, created_at, publish_at
      FROM posts
      WHERE visibility = 'public'
        AND (
          status = 'published'
          OR (
            status = 'scheduled'
            AND publish_at IS NOT NULL
            AND publish_at <= NOW()
          )
        )
      ORDER BY COALESCE(updated_at, publish_at, created_at) DESC
      `
    );

    const [categoryRows] = await db.query<SlugRow[]>(
      "SELECT slug FROM categories ORDER BY slug ASC"
    );
    const [tagRows] = await db.query<SlugRow[]>(
      "SELECT slug FROM tags ORDER BY slug ASC"
    );

    return [
      ...baseEntries,
      ...(postRows || []).map((post) => ({
        url: absoluteUrl(`/posts/${post.id || ""}`),
        lastModified: new Date(
          post.updated_at || post.publish_at || post.created_at || Date.now()
        ),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...(categoryRows || []).map((category) => ({
        url: absoluteUrl(`/category/${category.slug}`),
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...(tagRows || []).map((tag) => ({
        url: absoluteUrl(`/tags/${tag.slug}`),
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  } catch (error) {
    console.error("Failed to build sitemap:", error);
    return baseEntries;
  }
}
