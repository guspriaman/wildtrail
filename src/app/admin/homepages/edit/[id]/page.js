"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./edit.module.scss";
import Button from "@/src/components/ui/Button";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";

export default function EditHomepagePage() {
  const router = useRouter();
  const { id } = useParams();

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

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* ==========================
     LOAD HOMEPAGE DATA
  ========================== */
  useEffect(() => {
    async function loadHomepage() {
      try {
        const res = await fetch(`/api/homepages/${id}`);
        if (!res.ok) throw new Error("Gagal load homepage");

        const data = await res.json();

        setTitle(data.title || "");
        setTitleLink(data.title_link || "");
        setDescription(data.description || "");
        setStatus(data.status || "draft");

        setPublishAt(
          data.publish_at
            ? new Date(data.publish_at).toISOString().slice(0, 16)
            : ""
        );

        if (data.featured_image) {
          setFeaturedPreview(data.featured_image);
          setFeaturedImage({ url: data.featured_image });
        }

        if (data.background_image) {
          setBackgroundPreview(data.background_image);
          setBackgroundImage({ url: data.background_image });
        }
      } catch {
        alert("Gagal memuat data homepage");
      } finally {
        setLoading(false);
      }
    }

    loadHomepage();
  }, [id]);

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
      const res = await fetch(`/api/homepages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Gagal update homepage");
        return;
      }

      router.push("/admin/homepages");
    } catch {
      alert("Terjadi kesalahan server");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading...</p>;

  /* ==========================
     RENDER
  ========================== */
  return (
    <div className={styles.formContainer}>
      <h1>Edit Homepage</h1>

      {/* TITLE */}
      <div className={styles.field}>
        <label>Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* TITLE LINK */}
      <div className={styles.field}>
        <label>Title Link</label>
        <input
          type="text"
          value={titleLink}
          onChange={(e) => setTitleLink(e.target.value)}
        />
      </div>

      {/* DESCRIPTION */}
      <div className={styles.field}>
        <label>Description</label>
        <textarea
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {/* FEATURED IMAGE */}
      <div className={styles.imageBlock}>
        <label>Featured Image</label>
        <Button variant="outline" onClick={() => setFeaturedModal(true)}>
          Choose from Gallery
        </Button>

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
        <Button variant="outline" onClick={() => setBackgroundModal(true)}>
          Choose from Gallery
        </Button>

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
          Update & Publish
        </Button>

        {status === "scheduled" && (
          <Button
            variant="outline"
            disabled={submitting}
            onClick={() => handleSubmit("scheduled")}
          >
            Update Schedule
          </Button>
        )}
      </div>

      {/* FEATURED MODAL */}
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

      {/* BACKGROUND MODAL */}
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
