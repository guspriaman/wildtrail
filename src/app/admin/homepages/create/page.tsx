/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./CreatePage.module.scss";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import type { MediaLibraryItem, PostStatus } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

export default function CreateHomepagePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [titleLink, setTitleLink] = useState("");
  const [description, setDescription] = useState("");

  const [featuredImage, setFeaturedImage] = useState<MediaLibraryItem | null>(
    null
  );
  const [backgroundImage, setBackgroundImage] =
    useState<MediaLibraryItem | null>(null);

  const [featuredPreview, setFeaturedPreview] = useState("");
  const [backgroundPreview, setBackgroundPreview] = useState("");

  const [featuredModal, setFeaturedModal] = useState(false);
  const [backgroundModal, setBackgroundModal] = useState(false);

  const [status, setStatus] = useState<PostStatus>("draft");
  const [publishAt, setPublishAt] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function clearFeaturedImage() {
    setFeaturedImage(null);
    setFeaturedPreview("");
  }

  function clearBackgroundImage() {
    setBackgroundImage(null);
    setBackgroundPreview("");
  }

  async function handleSubmit(targetStatus: PostStatus) {
    if (!title || !titleLink || !description) {
      alert("Title, Title Link, dan Description wajib diisi");
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      alert("Tanggal publish wajib diisi");
      return;
    }

    setSubmitting(true);

    const payload = {
      title,
      title_link: titleLink,
      description,
      featured_image: featuredImage?.url || null,
      background_image: backgroundImage?.url || null,
      status: targetStatus,
      publish_at: targetStatus === "scheduled" ? publishAt : null,
    };

    try {
      const res = await fetch("/api/homepages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        alert(err.error || "Gagal membuat homepage");
        return;
      }

      router.push("/admin/homepages");
    } catch {
      alert("Terjadi kesalahan server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.formContainer}>
      <h1>Create Homepage</h1>

      <div className={styles.field}>
        <label>Title</label>
        <input
          type="text"
          placeholder="Judul homepage"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label>Title Link</label>
        <input
          type="text"
          placeholder="https://example.com / /promo"
          value={titleLink}
          onChange={(event) => setTitleLink(event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label>Description</label>
        <textarea
          rows={5}
          placeholder="Deskripsi homepage"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className={styles.imageBlock}>
        <label>Featured Image</label>

        <div className={styles.imageActions}>
          <Button variant="outline" onClick={() => setFeaturedModal(true)}>
            Choose from Gallery
          </Button>

          {featuredPreview && (
            <button
              type="button"
              className={styles.removeImage}
              onClick={clearFeaturedImage}
            >
              x
            </button>
          )}
        </div>

        {featuredPreview && (
          <div className={styles.previewWrapper}>
            <img
              src={featuredPreview}
              alt="Featured image preview"
              className={styles.previewImage}
            />

            <button
              type="button"
              className={styles.previewClose}
              onClick={clearFeaturedImage}
              aria-label="Remove featured image"
            >
              x
            </button>
          </div>
        )}
      </div>

      <div className={styles.imageBlock}>
        <label>Background Image</label>

        <div className={styles.imageActions}>
          <Button variant="outline" onClick={() => setBackgroundModal(true)}>
            Choose from Gallery
          </Button>

          {backgroundPreview && (
            <button
              type="button"
              className={styles.removeImage}
              onClick={clearBackgroundImage}
            >
              x
            </button>
          )}
        </div>

        {backgroundPreview && (
          <div className={styles.previewWrapper}>
            <img
              src={backgroundPreview}
              alt="Background image preview"
              className={styles.previewImage}
            />

            <button
              type="button"
              className={styles.previewClose}
              onClick={clearBackgroundImage}
              aria-label="Remove background image"
            >
              x
            </button>
          </div>
        )}
      </div>

      <div className={styles.publishBox}>
        <label>Status</label>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as PostStatus)}
        >
          <option value="draft">Draft</option>
          <option value="published">Publish Now</option>
          <option value="scheduled">Schedule</option>
        </select>

        {status === "scheduled" && (
          <input
            type="datetime-local"
            value={publishAt}
            onChange={(event) => setPublishAt(event.target.value)}
          />
        )}
      </div>

      <div className={styles.formActions}>
        <Button
          variant="secondary"
          disabled={submitting}
          onClick={() => handleSubmit("draft")}
        >
          Save Draft
        </Button>

        <Button
          variant="primary"
          disabled={submitting}
          onClick={() => handleSubmit("published")}
        >
          Publish
        </Button>

        {status === "scheduled" && (
          <Button
            variant="outline"
            disabled={submitting}
            onClick={() => handleSubmit("scheduled")}
          >
            Schedule
          </Button>
        )}
      </div>

      {featuredModal && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setFeaturedModal(false)}
            >
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item: MediaLibraryItem) => {
                setFeaturedImage(item);
                setFeaturedPreview(item.url);
                setFeaturedModal(false);
              }}
            />
          </div>
        </div>
      )}

      {backgroundModal && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setBackgroundModal(false)}
            >
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item: MediaLibraryItem) => {
                setBackgroundImage(item);
                setBackgroundPreview(item.url);
                setBackgroundModal(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
