/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import { FiEdit2, FiImage, FiPlay, FiTrash2 } from "react-icons/fi";
import styles from "./PinnedPostsPage.module.scss";
import type { MediaLibraryItem, PinnedMediaType, PinnedPostRecord, PostWithTagSummary } from "@/src/types/content";
import type { ApiErrorResponse, PinnedPostBody, PinnedPostsResponse } from "@/src/types/api";

const IMAGE_LIMIT = 5;
const VIDEO_LIMIT = 2;

type ToastState = {
  type: "success" | "error";
  message: string;
};

function resolveImage(src?: string | null): string {
  if (!src) return "/images/placeholder.jpg";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
  return `/${src}`;
}

function stripHtml(html = ""): string {
  return html.replace(/<[^>]*>/g, "");
}

function shortExcerpt(post: PinnedPostRecord): string {
  const source = post.excerpt?.trim() || stripHtml(post.content || "");
  return source.length > 100 ? `${source.slice(0, 100)}...` : source;
}

export default function PinnedPostsPage() {
  const [posts, setPosts] = useState<PostWithTagSummary[]>([]);
  const [items, setItems] = useState<PinnedPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showVideoPicker, setShowVideoPicker] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [postId, setPostId] = useState("");
  const [mediaType, setMediaType] = useState<PinnedMediaType>("image");
  const [sortOrder, setSortOrder] = useState(1);
  const [selectedVideo, setSelectedVideo] = useState<MediaLibraryItem | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [postsRes, pinnedRes] = await Promise.all([
          fetch("/api/posts"),
          fetch("/api/posts/pinned"),
        ]);

        const [postsData, pinnedData]: [PostWithTagSummary[], PinnedPostsResponse] =
          await Promise.all([postsRes.json(), pinnedRes.json()]);

        if (!active) return;

        setPosts(Array.isArray(postsData) ? postsData : []);
        setItems(Array.isArray(pinnedData.items) ? pinnedData.items : []);
      } catch (error) {
        console.error("Pinned posts load error:", error);
        if (active) {
          setToast({ type: "error", message: "Gagal memuat pinned posts." });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const imageItems = useMemo(
    () => items.filter((item) => item.media_type === "image").sort((a, b) => a.sort_order - b.sort_order),
    [items]
  );
  const videoItems = useMemo(
    () => items.filter((item) => item.media_type === "video").sort((a, b) => a.sort_order - b.sort_order),
    [items]
  );

  const selectablePosts = useMemo(
    () =>
      mediaType === "image"
        ? posts.filter((post) => Boolean(post.featured_image))
        : posts,
    [mediaType, posts]
  );

  const usedSlots = useMemo(() => {
    return new Set(
      items
        .filter(
          (item) => item.media_type === mediaType && item.pin_id !== editingId
        )
        .map((item) => item.sort_order)
    );
  }, [editingId, items, mediaType]);

  const slotOptions = useMemo(() => {
    const max = mediaType === "image" ? IMAGE_LIMIT : VIDEO_LIMIT;
    return Array.from({ length: max }, (_, index) => index + 1).filter(
      (slot) => !usedSlots.has(slot) || slot === sortOrder
    );
  }, [mediaType, sortOrder, usedSlots]);

  function resetForm() {
    setEditingId(null);
    setPostId("");
    setMediaType("image");
    setSortOrder(1);
    setSelectedVideo(null);
  }

  function editItem(item: PinnedPostRecord) {
    setEditingId(item.pin_id);
    setPostId(String(item.post_id));
    setMediaType(item.media_type);
    setSortOrder(item.sort_order);
    setSelectedVideo(
      item.media_type === "video" && item.media_url
        ? {
            id: item.pin_id,
            filename: item.title,
            url: item.media_url,
            mime: "video/mp4",
            title: item.title,
            alt: item.title,
          }
        : null
    );
  }

  async function saveItem() {
    if (!postId) {
      setToast({ type: "error", message: "Pilih post dulu." });
      return;
    }

    if (mediaType === "video" && !selectedVideo?.url) {
      setToast({ type: "error", message: "Pilih video untuk slot video." });
      return;
    }

    setSaving(true);

    try {
      const payload: PinnedPostBody = {
        id: editingId ?? undefined,
        post_id: Number(postId),
        media_type: mediaType,
        media_url: mediaType === "video" ? selectedVideo?.url ?? null : null,
        sort_order: sortOrder,
      };

      const res = await fetch("/api/posts/pinned", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json()) as ApiErrorResponse;
        setToast({ type: "error", message: err.error || "Gagal menyimpan slot pin." });
        return;
      }

      const pinnedRes = await fetch("/api/posts/pinned");
      const pinnedData = (await pinnedRes.json()) as PinnedPostsResponse;
      setItems(Array.isArray(pinnedData.items) ? pinnedData.items : []);
      setToast({
        type: "success",
        message: editingId ? "Pinned post berhasil diperbarui." : "Pinned post berhasil ditambahkan.",
      });
      resetForm();
    } catch {
      setToast({ type: "error", message: "Terjadi kesalahan saat menyimpan." });
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(id: number) {
    try {
      const res = await fetch(`/api/posts/pinned?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = (await res.json()) as ApiErrorResponse;
        setToast({ type: "error", message: err.error || "Gagal menghapus pinned post." });
        return;
      }

      setItems((prev) => prev.filter((item) => item.pin_id !== id));
      if (editingId === id) {
        resetForm();
      }
      setToast({ type: "success", message: "Pinned post berhasil dihapus." });
    } catch {
      setToast({ type: "error", message: "Terjadi kesalahan saat menghapus." });
    }
  }

  function renderSlotCard(slot: number, type: PinnedMediaType) {
    const item = items.find(
      (entry) => entry.media_type === type && entry.sort_order === slot
    );

    if (!item) {
      return (
        <div key={`${type}-${slot}`} className={`${styles.slotCard} ${styles.emptySlot}`}>
          <div className={styles.slotHeader}>
            <span className={styles.slotBadge}>
              {type === "image" ? <FiImage /> : <FiPlay />}
              {`${type} #${slot}`}
            </span>
          </div>
          <p>Slot masih kosong.</p>
        </div>
      );
    }

    const previewUrl =
      item.media_type === "video" ? item.media_url : item.featured_image;

    return (
      <article key={`${type}-${slot}`} className={styles.slotCard}>
        <div className={styles.slotHeader}>
          <span className={styles.slotBadge}>
            {type === "image" ? <FiImage /> : <FiPlay />}
            {`${type} #${slot}`}
          </span>
        </div>

        <div className={type === "video" ? styles.videoFrame : styles.imageFrame}>
          {item.media_type === "video" && previewUrl ? (
            <video src={previewUrl} muted playsInline />
          ) : (
            <img src={resolveImage(previewUrl)} alt={item.title} />
          )}
        </div>

        <div className={styles.slotContent}>
          <strong>{item.title}</strong>
          <p>{shortExcerpt(item)}</p>
        </div>

        <div className={styles.slotActions}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => editItem(item)}
            ariaLabel={`Edit pinned slot ${item.title}`}
            title="Edit"
          >
            <FiEdit2 />
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => void removeItem(item.pin_id)}
            ariaLabel={`Delete pinned slot ${item.title}`}
            title="Delete"
          >
            <FiTrash2 />
          </Button>
        </div>
      </article>
    );
  }

  if (loading) {
    return <div className={styles.emptyState}>Loading pinned posts workspace...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Pinned Showcase</span>
          <h1>Pinned Posts</h1>
          <p>
            Atur 5 slot image dan 2 slot video untuk section unggulan di homepage.
          </p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span>Image slots used</span>
          <strong>{imageItems.length} / {IMAGE_LIMIT}</strong>
        </div>
        <div className={styles.statCard}>
          <span>Video slots used</span>
          <strong>{videoItems.length} / {VIDEO_LIMIT}</strong>
        </div>
        <div className={styles.statCard}>
          <span>Available posts</span>
          <strong>{posts.length}</strong>
        </div>
      </div>

      <div className={styles.workspace}>
        <section className={styles.formCard}>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.eyebrow}>Pin Editor</span>
              <h2>{editingId ? "Edit pinned slot" : "Create pinned slot"}</h2>
            </div>
            {editingId ? (
              <Button variant="secondary" size="sm" onClick={resetForm}>
                Cancel Edit
              </Button>
            ) : null}
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label>Media Type</label>
              <select
                value={mediaType}
                onChange={(event) => {
                  const nextType = event.target.value as PinnedMediaType;
                  setMediaType(nextType);
                  setSortOrder(1);
                }}
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>

            <div className={styles.field}>
              <label>Slot</label>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(Number(event.target.value))}
              >
                {slotOptions.map((slot) => (
                  <option key={slot} value={slot}>
                    {mediaType} #{slot}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${styles.field} ${styles.fullSpan}`}>
              <label>Post</label>
              <select
                value={postId}
                onChange={(event) => setPostId(event.target.value)}
              >
                <option value="">Choose a post</option>
                {selectablePosts.map((post) => (
                  <option key={post.id} value={post.id}>
                    {post.title} / {post.status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {mediaType === "video" ? (
            <div className={styles.mediaPicker}>
              <div className={styles.mediaPickerHeader}>
                <div>
                  <strong>Video for pinned card</strong>
                  <p>Pilih video dari media library. Slot video maksimum 2.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowVideoPicker(true)}>
                  Choose Video
                </Button>
              </div>

              {selectedVideo?.url ? (
                <div className={styles.videoPreview}>
                  <video src={selectedVideo.url} controls />
                </div>
              ) : (
                <div className={styles.videoPlaceholder}>Belum ada video dipilih.</div>
              )}
            </div>
          ) : (
            <div className={styles.notePanel}>
              Image slot akan otomatis memakai featured image dari post yang dipilih.
            </div>
          )}

          <div className={styles.formActions}>
            <Button variant="primary" onClick={() => void saveItem()} disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Slot" : "Save Slot"}
            </Button>
          </div>
        </section>

        <section className={styles.boardColumn}>
          <div className={styles.boardSection}>
            <div className={styles.sectionHead}>
              <div>
                <span className={styles.eyebrow}>Video Pins</span>
                <h2>Horizontal video cards</h2>
              </div>
            </div>
            <div className={styles.videoGrid}>
              {Array.from({ length: VIDEO_LIMIT }, (_, index) =>
                renderSlotCard(index + 1, "video")
              )}
            </div>
          </div>

          <div className={styles.boardSection}>
            <div className={styles.sectionHead}>
              <div>
                <span className={styles.eyebrow}>Image Pins</span>
                <h2>Square image cards</h2>
              </div>
            </div>
            <div className={styles.imageGrid}>
              {Array.from({ length: IMAGE_LIMIT }, (_, index) =>
                renderSlotCard(index + 1, "image")
              )}
            </div>
          </div>
        </section>
      </div>

      {showVideoPicker ? (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setShowVideoPicker(false)}
            >
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item) => {
                if (!item.mime.startsWith("video/")) {
                  setToast({ type: "error", message: "Pilih file video untuk slot video." });
                  return;
                }

                setSelectedVideo(item);
                setShowVideoPicker(false);
              }}
            />
          </div>
        </div>
      ) : null}

      {toast ? (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}
