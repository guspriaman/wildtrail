/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./EditPage.module.scss";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import type { HomepageRecord, MediaLibraryItem, PostStatus } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

export default function EditHomepagePage() {
  const router = useRouter();
  const params = useParams<{ id: string | string[] }>();
  const homepageId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [title, setTitle] = useState("");
  const [titleLink, setTitleLink] = useState("");
  const [description, setDescription] = useState("");
  const [featuredImage, setFeaturedImage] = useState<MediaLibraryItem | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<MediaLibraryItem | null>(null);
  const [featuredPreview, setFeaturedPreview] = useState("");
  const [backgroundPreview, setBackgroundPreview] = useState("");
  const [featuredModal, setFeaturedModal] = useState(false);
  const [backgroundModal, setBackgroundModal] = useState(false);
  const [status, setStatus] = useState<PostStatus>("draft");
  const [publishAt, setPublishAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const checklist = useMemo(
    () => [
      { label: "Title added", done: Boolean(title.trim()) },
      { label: "Title link added", done: Boolean(titleLink.trim()) },
      { label: "Description written", done: Boolean(description.trim()) },
      { label: "Featured image selected", done: Boolean(featuredPreview) },
      { label: "Background image selected", done: Boolean(backgroundPreview) },
    ],
    [backgroundPreview, description, featuredPreview, title, titleLink]
  );

  function clearFeaturedImage() {
    setFeaturedImage(null);
    setFeaturedPreview("");
  }

  function clearBackgroundImage() {
    setBackgroundImage(null);
    setBackgroundPreview("");
  }

  useEffect(() => {
    let active = true;

    async function loadHomepage() {
      if (!homepageId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/homepages/${homepageId}`);
        if (!res.ok) throw new Error("Gagal load homepage");

        const data: HomepageRecord = await res.json();
        if (!active) return;

        setTitle(data.title || "");
        setTitleLink(data.title_link || "");
        setDescription(data.description || "");
        setStatus(data.status || "draft");
        setPublishAt(data.publish_at ? new Date(data.publish_at).toISOString().slice(0, 16) : "");

        if (data.featured_image) {
          setFeaturedPreview(data.featured_image);
          setFeaturedImage({
            id: 0,
            filename: "featured-image",
            url: data.featured_image,
            mime: "image/*",
            title: null,
            alt: null,
          });
        }

        if (data.background_image) {
          setBackgroundPreview(data.background_image);
          setBackgroundImage({
            id: 0,
            filename: "background-image",
            url: data.background_image,
            mime: "image/*",
            title: null,
            alt: null,
          });
        }
      } catch {
        setToast({ type: "error", message: "Gagal memuat data homepage" });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadHomepage();

    return () => {
      active = false;
    };
  }, [homepageId]);

  async function handleSubmit(targetStatus: PostStatus) {
    if (!title || !titleLink || !description) {
      setToast({ type: "error", message: "Title, Title Link, dan Description wajib diisi." });
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      setToast({ type: "error", message: "Tanggal publish wajib diisi." });
      return;
    }

    if (!homepageId) {
      setToast({ type: "error", message: "ID homepage tidak ditemukan." });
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
      const res = await fetch(`/api/homepages/${homepageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        setToast({ type: "error", message: err.error || "Gagal update homepage" });
        return;
      }

      setToast({ type: "success", message: "Homepage berhasil diperbarui." });
      window.setTimeout(() => router.push("/admin/homepages"), 700);
    } catch {
      setToast({ type: "error", message: "Terjadi kesalahan server" });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className={styles.loading}>Loading...</p>;

  return (
    <div className={styles.formContainer}>
      <div className={styles.pageHeader}>
        <div className={styles.pageHeaderContent}>
          <div>
            <h1>Edit Homepage</h1>
            <p className={styles.pageIntro}>
              Perbarui section hero homepage dengan layout editor yang lebih rapi.
            </p>
          </div>
          <div className={styles.pageQuickActions}>
            <Button type="button" variant="secondary" size="sm" disabled={submitting} onClick={() => handleSubmit("draft")}>
              Save Draft
            </Button>
            <Button type="button" variant="primary" size="sm" disabled={submitting} onClick={() => handleSubmit("published")}>
              Update & Publish
            </Button>
          </div>
        </div>
      </div>

      <div className={styles.editorLayout}>
        <section className={styles.editorColumn}>
          <div className={styles.editorCard}>
            <div className={styles.field}>
              <label>Title</label>
              <input type="text" value={title} onChange={(event) => setTitle(event.target.value)} />
            </div>

            <div className={styles.field}>
              <label>Title Link</label>
              <input
                type="text"
                value={titleLink}
                onChange={(event) => setTitleLink(event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label>Description</label>
              <textarea
                className={styles.textarea}
                rows={7}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
          </div>
        </section>

        <aside className={styles.sidebarColumn}>
          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Publish</h3>
            </div>
            <div className={styles.publishSummary}>
              <span className={styles.summaryLabel}>Current Status</span>
              <div className={styles.summaryPills}>
                <span className={styles.statusPill}>{status}</span>
                <span className={styles.statusPill}>{featuredPreview || backgroundPreview ? "Has media" : "Draft media"}</span>
              </div>
            </div>
            <div className={styles.publishBox}>
              <label>Status</label>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as PostStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Publish now</option>
                <option value="scheduled">Schedule</option>
              </select>

              {status === "scheduled" && (
                <input
                  type="datetime-local"
                  value={publishAt}
                  onChange={(event) => setPublishAt(event.target.value)}
                />
              )}

              <div className={styles.publishMeta}>
                <div><span>Publish time</span><strong>{publishAt || "Immediately"}</strong></div>
                <div><span>Assets</span><strong>{featuredPreview || backgroundPreview ? "Ready" : "Waiting"}</strong></div>
              </div>

              <div className={styles.formActions}>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => handleSubmit("draft")}
                >
                  Save Draft
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  disabled={submitting}
                  onClick={() => handleSubmit("published")}
                >
                  Update & Publish
                </Button>

                {status === "scheduled" && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => handleSubmit("scheduled")}
                  >
                    Update Schedule
                  </Button>
                )}
              </div>
            </div>
          </section>

          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Featured Image</h3>
            </div>
            <div className={styles.imageBlock}>
              <Button type="button" variant="outline" onClick={() => setFeaturedModal(true)}>
                Choose from Gallery
              </Button>
              {featuredPreview && (
                <Button type="button" variant="secondary" size="sm" onClick={clearFeaturedImage}>
                  Remove Image
                </Button>
              )}
              {featuredPreview ? (
                <div className={styles.previewWrapper}>
                  <img
                    src={featuredPreview}
                    alt="Featured image preview"
                    className={styles.previewImage}
                  />
                </div>
              ) : (
                <div className={styles.imagePlaceholder}>Belum ada featured image dipilih.</div>
              )}
              <div className={styles.imageMeta}>
                <div><span>Source</span><strong>{featuredImage ? "Gallery" : "None"}</strong></div>
                <div><span>State</span><strong>{featuredPreview ? "Ready" : "Waiting"}</strong></div>
              </div>
            </div>
          </section>

          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Background Image</h3>
            </div>
            <div className={styles.imageBlock}>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBackgroundModal(true)}
              >
                Choose from Gallery
              </Button>
              {backgroundPreview && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={clearBackgroundImage}
                >
                  Remove Image
                </Button>
              )}
              {backgroundPreview ? (
                <div className={styles.previewWrapper}>
                  <img
                    src={backgroundPreview}
                    alt="Background image preview"
                    className={styles.previewImage}
                  />
                </div>
              ) : (
                <div className={styles.imagePlaceholder}>Belum ada background image dipilih.</div>
              )}
              <div className={styles.imageMeta}>
                <div><span>Source</span><strong>{backgroundImage ? "Gallery" : "None"}</strong></div>
                <div><span>State</span><strong>{backgroundPreview ? "Ready" : "Waiting"}</strong></div>
              </div>
            </div>
          </section>

          <section className={styles.sidebarCard}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Checklist</h3>
            </div>
            <div className={styles.checklist}>
              {checklist.map((item) => (
                <div key={item.label} className={styles.checkItem}>
                  <span>{item.label}</span>
                  <span className={item.done ? styles.checkDone : styles.checkPending}>
                    {item.done ? "Done" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>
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
