import HomePageClient from "./HomePageClient";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  buildMetadata,
  collectionPageJsonLd,
} from "@/src/lib/seo";
import {
  getHomepagePosts,
  getPinnedPosts,
  getPublishedHomepageSlides,
  getPublishedStories,
  getPublicCategories,
  getPublicTags,
} from "@/src/lib/public-content";

export const metadata = buildMetadata({
  title: `${SITE_NAME} | Travel Stories, Visual Journeys, and Destination Notes`,
  description: SITE_DESCRIPTION,
  path: "/",
  keywords: [
    "wildtrail home",
    "travel magazine indonesia",
    "destination stories",
    "visual travel journal",
    "travel homepage",
  ],
});

export default async function HomePage() {
  const [posts, categories, tags, homepageItems, stories, pinnedItems] = await Promise.all([
    getHomepagePosts(),
    getPublicCategories(),
    getPublicTags(),
    getPublishedHomepageSlides(),
    getPublishedStories(),
    getPinnedPosts(),
  ]);

  const homepageJsonLd = collectionPageJsonLd({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: "/",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd) }}
      />
      <HomePageClient
        posts={posts}
        categories={categories}
        tags={tags}
        homepageItems={homepageItems}
        stories={stories}
        pinnedItems={pinnedItems}
      />
    </>
  );
}
