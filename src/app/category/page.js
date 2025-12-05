"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation"; // untuk ambil ?slug=xxx
import PostListByCategory from "../../components/category/PostListByCategory";

export default function CategoryPage() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug"); // ambil slug dari URL
  const [currentSlug, setCurrentSlug] = useState(slug);

  useEffect(() => {
    setCurrentSlug(slug);
  }, [slug]);

  if (!currentSlug) return <p>Silahkan pilih kategori.</p>;

  return <PostListByCategory slug={currentSlug} />;
}
