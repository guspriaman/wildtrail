import PostsPageClient from "./PostsPageClient";
import { buildMetadata, collectionPageJsonLd } from "@/src/lib/seo";
import { getPublishedPosts, searchPublishedPosts } from "@/src/lib/public-content";

const pageTitle = "Latest Stories and Destination Articles";
const pageDescription =
  "Jelajahi artikel terbaru, travel stories, destination notes, dan editorial perjalanan dari WildTrail.";

interface PostsPageProps {
  searchParams?: Promise<{ search?: string }>;
}

export async function generateMetadata({
  searchParams,
}: PostsPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const searchQuery = resolvedSearchParams?.search?.trim() || "";

  if (searchQuery) {
    return buildMetadata({
      title: `Search: ${searchQuery}`,
      description: `Hasil pencarian WildTrail untuk ${searchQuery}.`,
      path: `/posts?search=${encodeURIComponent(searchQuery)}`,
      noIndex: true,
      keywords: [searchQuery, "wildtrail search"],
    });
  }

  return buildMetadata({
    title: pageTitle,
    description: pageDescription,
    path: "/posts",
    keywords: [
      "latest travel stories",
      "travel articles",
      "destination articles",
      "wildtrail posts",
    ],
  });
}

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const searchQuery = resolvedSearchParams?.search?.trim() || "";
  const posts = searchQuery
    ? await searchPublishedPosts(searchQuery)
    : await getPublishedPosts();

  const postsJsonLd = collectionPageJsonLd({
    title: pageTitle,
    description: pageDescription,
    path: "/posts",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(postsJsonLd) }}
      />
      <PostsPageClient posts={posts} searchQuery={searchQuery} />
    </>
  );
}
