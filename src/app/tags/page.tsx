import TagsIndexClient from "./TagsIndexClient";
import { buildMetadata, collectionPageJsonLd } from "@/src/lib/seo";
import { getPublishedPosts } from "@/src/lib/public-content";

const pageTitle = "Tags Index";
const pageDescription =
  "Masuk ke semua artikel WildTrail lewat tag, lokasi, musim, dan topik yang paling relevan dengan perjalananmu.";

export const metadata = buildMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/tags",
  keywords: ["travel tags", "topic index", "wildtrail tags"],
});

export default async function TagsPage() {
  const posts = await getPublishedPosts();

  const tagsJsonLd = collectionPageJsonLd({
    title: pageTitle,
    description: pageDescription,
    path: "/tags",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tagsJsonLd) }}
      />
      <TagsIndexClient posts={posts} />
    </>
  );
}
