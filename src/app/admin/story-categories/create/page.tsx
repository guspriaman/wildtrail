"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../StoryCategoriesPage.module.scss";
import type { ApiErrorResponse } from "@/src/types/api";

export default function CreateStoryCategoryPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: { preventDefault(): void }) {
    event.preventDefault();
    setLoading(true);

    const res = await fetch("/api/story-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });

    setLoading(false);

    if (!res.ok) {
      const err: ApiErrorResponse = await res.json();
      alert(err.error || "Gagal membuat category");
      return;
    }

    router.push("/admin/story-categories");
  }

  return (
    <div className={styles.container}>
      <h1>Create Story Category</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          Name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>

        <label>
          Slug
          <input
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            required
          />
        </label>

        <button disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
}
