import CategoryIndexClient from "./CategoryIndexClient";
import { buildMetadata, collectionPageJsonLd } from "@/src/lib/seo";
import { getPublishedPosts } from "@/src/lib/public-content";

const pageTitle = "Category Index";
const pageDescription =
  "Telusuri semua artikel WildTrail berdasarkan kategori editorial untuk menemukan topik perjalanan yang paling relevan.";

export const metadata = buildMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/category",
  keywords: [
    "travel categories",
    "destination categories",
    "wildtrail category index",
  ],
});

export default async function CategoryIndexPage() {
  const posts = await getPublishedPosts();

  const categoryIndexJsonLd = collectionPageJsonLd({
    title: pageTitle,
    description: pageDescription,
    path: "/category",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryIndexJsonLd) }}
      />
      <CategoryIndexClient posts={posts} />
    </>
  );
}
