import Footer from "@/src/components/footer/Footer";
import Header from "@/src/components/header/Header";
import type { ReactNode } from "react";
import { buildMetadata } from "@/src/lib/seo";

export const metadata = buildMetadata({
  title: "Travel Stories and Editorial Archive",
  description:
    "Arsip artikel WildTrail berisi destination stories, visual essays, travel notes, dan editorial perjalanan terbaru.",
  path: "/posts",
});

interface PostsLayoutProps {
  children: ReactNode;
}

export default function PostsLayout({ children }: PostsLayoutProps) {
  return (
    <div
      style={{
        background: "#f8faf8",
        minHeight: "100vh",
      }}
    >
      <Header />

      <main
        style={{
          maxWidth: "100%",
          margin: "0 auto",
          padding: "30px 0",
        }}
      >
        {children}
      </main>

      <Footer />
    </div>
  );
}
