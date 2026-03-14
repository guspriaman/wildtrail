import type { ReactNode } from "react";

export const metadata = {
  title: "Posts - Frontend",
};

interface PostsLayoutProps {
  children: ReactNode;
}

export default function PostsLayout({ children }: PostsLayoutProps) {
  return (
    <div
      style={{
        fontFamily: "Open Sans, sans-serif",
        background: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      <main
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "30px 20px",
        }}
      >
        {children}
      </main>
    </div>
  );
}
