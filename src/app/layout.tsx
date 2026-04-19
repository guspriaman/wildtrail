import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  buildMetadata,
  organizationJsonLd,
  websiteJsonLd,
} from "@/src/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  icons: {
    icon: [{ url: "/logo/logo.png", type: "image/png" }],
    apple: [{ url: "/logo/logo.png", type: "image/png" }],
    shortcut: ["/logo/logo.png"],
  },
  ...buildMetadata({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: "/",
    keywords: [
      "travel news",
      "travel journal",
      "destination stories",
      "travel inspiration",
    ],
  }),
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const structuredData = [organizationJsonLd(), websiteJsonLd()];

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-white text-black min-h-screen">
        {structuredData.map((entry, index) => (
          <script
            key={`jsonld-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
          />
        ))}
        <main className="min-h-screen w-full">{children}</main>
      </body>
    </html>
  );
}
