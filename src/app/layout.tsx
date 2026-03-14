import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "WildTrail",
  description: "WildTrail official website",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-white text-black min-h-screen">
        <main className="min-h-screen w-full">{children}</main>
      </body>
    </html>
  );
}
