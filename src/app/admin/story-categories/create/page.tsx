"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import styles from "../StoryCategoriesPage.module.scss";
import type { ApiErrorResponse } from "@/src/types/api";

function generateSlug(name = ""): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function CreateStoryCategoryPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  async function handleSubmit(event: { preventDefault(): void }) {
    event.preventDefault();

    if (!name.trim()) {
      setToast({ type: "error", message: "Name wajib diisi." });
      return;
    }

    setLoading(true);

    const res = await fetch("/api/story-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });

    setLoading(false);

    if (!res.ok) {
      const err: ApiErrorResponse = await res.json();
      setToast({
        type: "error",
        message: err.error || "Gagal membuat category",
      });
      return;
    }

    setToast({ type: "success", message: "Story category berhasil dibuat." });
    window.setTimeout(() => router.push("/admin/story-categories"), 700);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Taxonomy</span>
          <h1>Create Story Category</h1>
          <p>Tambahkan kategori baru untuk alur stories dan konten visual singkat.</p>
        </div>
      </div>

      <form className={styles.modal} onSubmit={handleSubmit}>
        <div className={styles.modalHeader}>
          <div>
            <span className={styles.modalEyebrow}>New Story Category</span>
            <h2>Create Category</h2>
          </div>
        </div>

        <div className={styles.formGrid}>
          <label>
            <span>Name</span>
            <input
              value={name}
              onChange={(event) => {
                const value = event.target.value;
                setName(value);
                setSlug(generateSlug(value));
              }}
              required
            />
          </label>

          <label>
            <span>Slug</span>
            <input value={slug} onChange={(event) => setSlug(generateSlug(event.target.value))} required />
          </label>
        </div>

        <div className={styles.modalActions}>
          <Button variant="secondary" onClick={() => router.push("/admin/story-categories")}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Saving..." : "Save Category"}
          </Button>
        </div>
      </form>

      {toast ? (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      ) : null}
    </div>
  );
}
