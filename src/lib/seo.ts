import type { Metadata } from "next";

interface BuildMetadataOptions {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  keywords?: string[];
  noIndex?: boolean;
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface CollectionPageJsonLdOptions {
  title: string;
  description: string;
  path?: string;
}

interface ArticleJsonLdOptions {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string | null;
  section?: string | null;
  keywords?: string[];
}

export const SITE_NAME = "WildTrail";
export const SITE_DESCRIPTION =
  "WildTrail adalah majalah digital perjalanan dan visual storytelling yang menampilkan artikel, destinasi, dan editorial travel yang dikurasi.";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
  /\/$/,
  ""
);
export const DEFAULT_OG_IMAGE = "/logo/logo.png";
export const DEFAULT_KEYWORDS = [
  "WildTrail",
  "travel magazine",
  "travel stories",
  "destination journal",
  "travel editorial",
  "wisata",
  "petualangan",
  "travel indonesia",
];

export function absoluteUrl(path = "/"): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export function resolveSeoImage(src?: string | null): string | undefined {
  if (!src) return absoluteUrl(DEFAULT_OG_IMAGE);
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/")) return absoluteUrl(src);
  return absoluteUrl(`/${src}`);
}

export function stripHtml(html = ""): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function summarizeText(text = "", limit = 160): string {
  const plainText = stripHtml(text);
  if (plainText.length <= limit) {
    return plainText;
  }

  return `${plainText.slice(0, limit - 1).trim()}...`;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
  keywords = [],
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  const resolvedImage = resolveSeoImage(image);
  const mergedKeywords = Array.from(new Set([...DEFAULT_KEYWORDS, ...keywords]));

  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      locale: "id_ID",
      images: resolvedImage
        ? [
            {
              url: resolvedImage,
              alt: title,
            },
          ]
        : [],
    },
    twitter: {
      card: resolvedImage ? "summary_large_image" : "summary",
      title,
      description,
      images: resolvedImage ? [resolvedImage] : [],
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: resolveSeoImage(DEFAULT_OG_IMAGE),
    description: SITE_DESCRIPTION,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/posts?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function collectionPageJsonLd({
  title,
  description,
  path = "/",
}: CollectionPageJsonLdOptions) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: absoluteUrl(path),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export function articleJsonLd({
  title,
  description,
  path,
  image,
  publishedAt,
  updatedAt,
  authorName,
  section,
  keywords = [],
}: ArticleJsonLdOptions) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: absoluteUrl(path),
    image: resolveSeoImage(image),
    datePublished: publishedAt || undefined,
    dateModified: updatedAt || publishedAt || undefined,
    author: {
      "@type": "Person",
      name: authorName || SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: resolveSeoImage(DEFAULT_OG_IMAGE),
      },
    },
    articleSection: section || undefined,
    keywords: keywords.join(", ") || undefined,
    mainEntityOfPage: absoluteUrl(path),
  };
}
