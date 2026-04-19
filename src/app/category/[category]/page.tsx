import type { Metadata } from "next";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildMetadata,
  collectionPageJsonLd,
} from "@/src/lib/seo";
import { getCategoryBySlug, getPostsByCategory } from "@/src/lib/public-content";
import CategoryPageClient from "./CategoryPageClient";

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const categoryData = await getCategoryBySlug(category);
  const categoryName = categoryData?.name || category.replace(/-/g, " ");

  return buildMetadata({
    title: `${categoryName} Articles`,
    description: `Jelajahi artikel WildTrail dalam kategori ${categoryName}, mulai dari destination notes hingga editorial perjalanan terbaru.`,
    path: `/category/${category}`,
    keywords: [categoryName, `${categoryName} travel stories`, "travel category"],
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const [categoryData, posts] = await Promise.all([
    getCategoryBySlug(category),
    getPostsByCategory(category),
  ]);
  const categoryName = categoryData?.name || category.replace(/-/g, " ");

  const structuredData = [
    collectionPageJsonLd({
      title: `${categoryName} Articles`,
      description: `Jelajahi artikel WildTrail dalam kategori ${categoryName}.`,
      path: `/category/${category}`,
    }),
    breadcrumbJsonLd([
      { name: "Home", url: absoluteUrl("/") },
      { name: "Categories", url: absoluteUrl("/category") },
      { name: categoryName, url: absoluteUrl(`/category/${category}`) },
    ]),
  ];

  return (
    <>
      {structuredData.map((entry, index) => (
        <script
          key={`category-jsonld-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}
      <CategoryPageClient posts={posts} categoryName={categoryName} />
    </>
  );
}
