import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db, ensurePostSchema } from "@/src/lib/db";
import PostPageClient from "./PostPageClient";
import type { PostRecord, Tag } from "@/src/types/content";
import {
  absoluteUrl,
  articleJsonLd,
  breadcrumbJsonLd,
  buildMetadata,
  resolveSeoImage,
  summarizeText,
} from "@/src/lib/seo";
import { getRecentPublishedPosts } from "@/src/lib/public-content";
import "./PostDetailPage.scss";

interface PageProps {
  params: Promise<{ id: string }>;
}

type PublicPost = PostRecord & {
  tags: Tag[];
};

async function getPublicPost(id: string): Promise<PublicPost | null> {
  await ensurePostSchema();

  await db.query(
    `
    UPDATE posts
    SET status = 'published',
        publish_at = NULL
    WHERE id = ?
      AND status = 'scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    `,
    [id]
  );

  const [postRows] = await db.query(
    `
    SELECT
      p.*,
      c.name AS category_name,
      c.slug AS category_slug
    FROM posts p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.id = ?
      AND p.visibility = 'public'
      AND (
        p.status = 'published'
        OR (
          p.status = 'scheduled'
          AND p.publish_at IS NOT NULL
          AND p.publish_at <= NOW()
        )
      )
    LIMIT 1
    `,
    [id]
  );

  const posts = postRows as PostRecord[];
  if (posts.length === 0) {
    return null;
  }

  const [tagRows] = await db.query(
    `
    SELECT
      t.id,
      t.name,
      t.slug,
      t.type
    FROM tags t
    INNER JOIN post_tags pt ON pt.tag_id = t.id
    WHERE pt.post_id = ?
    ORDER BY t.name ASC
    `,
    [id]
  );

  return {
    ...posts[0],
    tags: tagRows as Tag[],
  };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPublicPost(id);

  if (!post) {
    return buildMetadata({
      title: "Post Not Found",
      description: "Konten yang kamu cari tidak tersedia.",
      path: `/posts/${id}`,
      noIndex: true,
    });
  }

  const title = post.seo_title?.trim() || post.title;
  const description =
    post.meta_description?.trim() ||
    post.excerpt?.trim() ||
    summarizeText(post.content, 160);
  const path = `/posts/${id}`;
  const image = resolveSeoImage(post.featured_image);
  const metadata = buildMetadata({
    title,
    description,
    path,
    image,
    type: "article",
    keywords: [
      post.category_name || "",
      ...(post.tags || []).map((tag) => tag.name),
    ].filter(Boolean),
  });

  return {
    ...metadata,
    openGraph: {
      ...(metadata.openGraph ?? {}),
      type: "article",
      publishedTime: post.publish_at || post.created_at,
      modifiedTime: post.updated_at || post.publish_at || post.created_at,
      authors: [post.author_name || "WildTrail"],
      section: post.category_name || undefined,
      tags: post.tags.map((tag) => tag.name),
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const post = await getPublicPost(id);

  if (!post) {
    notFound();
  }
  const recentPosts = await getRecentPublishedPosts(id, 4);

  const title = post.seo_title?.trim() || post.title;
  const description =
    post.meta_description?.trim() ||
    post.excerpt?.trim() ||
    summarizeText(post.content, 160);
  const postPath = `/posts/${id}`;
  const structuredData = [
    articleJsonLd({
      title,
      description,
      path: postPath,
      image: post.featured_image,
      publishedAt: post.publish_at || post.created_at,
      updatedAt: post.updated_at || post.publish_at || post.created_at,
      authorName: post.author_name,
      section: post.category_name,
      keywords: post.tags.map((tag) => tag.name),
    }),
    breadcrumbJsonLd([
      { name: "Home", url: absoluteUrl("/") },
      { name: "Stories", url: absoluteUrl("/posts") },
      ...(post.category_name && post.category_slug
        ? [
            {
              name: post.category_name,
              url: absoluteUrl(`/category/${post.category_slug}`),
            },
          ]
        : []),
      { name: post.title, url: absoluteUrl(postPath) },
    ]),
  ];

  return (
    <>
      {structuredData.map((entry, index) => (
        <script
          key={`post-jsonld-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}
      <PostPageClient postId={id} post={post} recentPosts={recentPosts} />
    </>
  );
}
