import type { Metadata } from "next";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildMetadata,
  collectionPageJsonLd,
} from "@/src/lib/seo";
import { getPostsByTag, getTagBySlugOrId } from "@/src/lib/public-content";
import TagPageClient from "./TagPageClient";

interface PageProps {
  params: Promise<{ tags: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { tags } = await params;
  const tagData = await getTagBySlugOrId(tags);
  const tagName = tagData?.name || tags.replace(/-/g, " ");

  return buildMetadata({
    title: `${tagName} Stories`,
    description: `Temukan artikel WildTrail yang ditandai dengan ${tagName}, mulai dari visual stories, destination notes, hingga editorial travel.`,
    path: `/tags/${tags}`,
    keywords: [tagName, `${tagName} stories`, "travel tags"],
  });
}

export default async function TagPage({ params }: PageProps) {
  const { tags } = await params;
  const [tagData, posts] = await Promise.all([
    getTagBySlugOrId(tags),
    getPostsByTag(tags),
  ]);
  const tagName = tagData?.name || tags.replace(/-/g, " ");

  const structuredData = [
    collectionPageJsonLd({
      title: `${tagName} Stories`,
      description: `Temukan artikel WildTrail yang ditandai dengan ${tagName}.`,
      path: `/tags/${tags}`,
    }),
    breadcrumbJsonLd([
      { name: "Home", url: absoluteUrl("/") },
      { name: "Tags", url: absoluteUrl("/tags") },
      { name: tagName, url: absoluteUrl(`/tags/${tags}`) },
    ]),
  ];

  return (
    <>
      {structuredData.map((entry, index) => (
        <script
          key={`tag-jsonld-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}
      <TagPageClient posts={posts} tagName={tagName} />
    </>
  );
}
