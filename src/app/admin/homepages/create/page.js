"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./create.module.scss";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";

export default function CreateHomepagePage() {
  const router = useRouter();

  /* ==========================
     FORM STATE
  ========================== */
  const [title, setTitle] = useState("");
  const [titleLink, setTitleLink] = useState("");
  const [description, setDescription] = useState("");

  /* ==========================
     IMAGE STATE
  ========================== */
  const [featuredImage, setFeaturedImage] = useState(null);
  const [backgroundImage, setBackgroundImage] = useState(null);

  const [featuredPreview, setFeaturedPreview] = useState("");
  const [backgroundPreview, setBackgroundPreview] = useState("");

  const [featuredModal, setFeaturedModal] = useState(false);
  const [backgroundModal, setBackgroundModal] = useState(false);

  const clearFeaturedImage = () => {
    setFeaturedImage(null);
    setFeaturedPreview("");
  };

  const clearBackgroundImage = () => {
    setBackgroundImage(null);
    setBackgroundPreview("");
  };

  /* ==========================
     PUBLISH STATE
  ========================== */
  const [status, setStatus] = useState("draft");
  const [publishAt, setPublishAt] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* ==========================
     SUBMIT
  ========================== */
  async function handleSubmit(targetStatus) {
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
        const err = await res.json();
        alert(err.error || "Gagal membuat homepage");
        return;
      }

      router.push("/admin/homepages");
    } catch (err) {
      alert("Terjadi kesalahan server");
    } finally {
      setSubmitting(false);
    }
  }

  /* ==========================
     RENDER
  ========================== */
  return (
    <div className={styles.formContainer}>
      <h1>Create Homepage</h1>

      {/* TITLE */}
      <div className={styles.field}>
        <label>Title</label>
        <input
          type="text"
          placeholder="Judul homepage"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* TITLE LINK */}
      <div className={styles.field}>
        <label>Title Link</label>
        <input
          type="text"
          placeholder="https://example.com / /promo"
          value={titleLink}
          onChange={(e) => setTitleLink(e.target.value)}
        />
      </div>

      {/* DESCRIPTION */}
      <div className={styles.field}>
        <label>Description</label>
        <textarea
          rows={5}
          placeholder="Deskripsi homepage"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {/* FEATURED IMAGE */}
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
              ✕
            </button>
          )}
        </div>

        {/* {featuredPreview && (
          <img src={featuredPreview} className={styles.previewImage} />
        )} */}
        {featuredPreview && (
          <div className={styles.previewWrapper}>
            <img src={featuredPreview} className={styles.previewImage} />

            <button
              type="button"
              className={styles.previewClose}
              onClick={clearFeaturedImage}
              aria-label="Remove featured image"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* BACKGROUND IMAGE */}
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
              ✕
            </button>
          )}
        </div>

        {/* {backgroundPreview && (
          <img src={backgroundPreview} className={styles.previewImage} />
        )} */}
        {backgroundPreview && (
          <div className={styles.previewWrapper}>
            <img src={backgroundPreview} className={styles.previewImage} />

            <button
              type="button"
              className={styles.previewClose}
              onClick={clearBackgroundImage}
              aria-label="Remove background image"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* PUBLISH */}
      <div className={styles.publishBox}>
        <label>Status</label>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="draft">Draft</option>
          <option value="published">Publish Now</option>
          <option value="scheduled">Schedule</option>
        </select>

        {status === "scheduled" && (
          <input
            type="datetime-local"
            value={publishAt}
            onChange={(e) => setPublishAt(e.target.value)}
          />
        )}
      </div>

      {/* ACTION */}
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

      {/* FEATURED GALLERY MODAL */}
      {featuredModal && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              className={styles.close}
              onClick={() => setFeaturedModal(false)}
            >
              ×
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item) => {
                setFeaturedImage(item);
                setFeaturedPreview(item.url);
                setFeaturedModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* BACKGROUND GALLERY MODAL */}
      {backgroundModal && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              className={styles.close}
              onClick={() => setBackgroundModal(false)}
            >
              ×
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item) => {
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
