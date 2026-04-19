/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import { FiCopy, FiEdit2, FiTrash2 } from "react-icons/fi";
import styles from "./GalleryPage.module.scss";
import type { MediaLibraryItem } from "@/src/types/content";
import type {
  GalleryDeleteBody,
  GalleryListResponse,
  GalleryMutationResponse,
} from "@/src/types/api";

const DEFAULT_PER_PAGE = 24;

type PageInfo = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
};

type EditMetaState = {
  title: string;
  alt: string;
  url: string;
};

function createDefaultPageInfo(): PageInfo {
  return {
    page: 1,
    perPage: DEFAULT_PER_PAGE,
    total: 0,
    totalPages: 1,
  };
}

export default function GalleryAdminPage() {
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo>(createDefaultPageInfo());
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [selected, setSelected] = useState<MediaLibraryItem | null>(null);
  const [editMeta, setEditMeta] = useState<EditMetaState>({
    title: "",
    alt: "",
    url: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaLibraryItem | null>(null);

  function showSuccess(message: string) {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 1800);
  }

  function showError(message: string) {
    setErrorMessage(message);
  }

  async function load(page = 1) {
    setLoading(true);
    const res = await fetch(
      `/api/gallery/list?page=${page}&perPage=${
        pageInfo.perPage
      }&q=${encodeURIComponent(q)}&type=${type}`
    );
    const json: GalleryListResponse = await res.json();
    if (json.success) {
      setItems(json.data);
      setPageInfo(json.pagination);
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;

    async function initialLoad() {
      setLoading(true);
      const res = await fetch(
        `/api/gallery/list?page=1&perPage=${DEFAULT_PER_PAGE}&q=&type=`
      );
      const json: GalleryListResponse = await res.json();
      if (!active) return;
      if (json.success) {
        setItems(json.data);
        setPageInfo(json.pagination);
      }
      setLoading(false);
    }

    void initialLoad();
    return () => {
      active = false;
    };
  }, []);

  async function handleUpload(event: { preventDefault(): void }) {
    event.preventDefault();
    if (!file) return showError("Pilih file dulu.");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/gallery/upload", {
      method: "POST",
      body: formData,
    });
    const json: GalleryMutationResponse = await res.json();
    if (json.success) {
      showSuccess("Upload berhasil.");
      await load(1);
      setFile(null);
    } else {
      showError(`Upload gagal: ${json.error || "unknown"}`);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch("/api/gallery/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id } satisfies GalleryDeleteBody),
    });
    const json: GalleryMutationResponse = await res.json();
    if (json.success) {
      await load(pageInfo.page);
      setDeleteTarget(null);
      showSuccess("Asset berhasil dihapus.");
    } else {
      showError("Gagal hapus");
    }
  }

  function openEdit(item: MediaLibraryItem) {
    setSelected(item);
    setEditMeta({
      title: item.title || "",
      alt: item.alt || "",
      url: item.url || "",
    });
  }

  async function handleSaveMeta() {
    if (!selected) return;

    if (!editMeta.url.startsWith("/")) {
      showError("URL harus relative (contoh: /uploads/image.jpg)");
      return;
    }

    const res = await fetch("/api/gallery/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selected.id,
        title: editMeta.title,
        alt: editMeta.alt,
        url: editMeta.url,
      }),
    });

    const json: GalleryMutationResponse = await res.json();

    if (json.success) {
      showSuccess("Metadata berhasil disimpan.");
      setSelected(null);
      await load(pageInfo.page);
    } else {
      showError("Gagal simpan");
    }
  }

  async function copyUrl(url: string) {
    const finalUrl = url.startsWith("http")
      ? url
      : window.location.origin + url;

    await navigator.clipboard.writeText(finalUrl);
    showSuccess("URL berhasil disalin.");
  }

  const stats = useMemo(
    () => [
      { label: "Assets", value: pageInfo.total },
      {
        label: "Images",
        value: items.filter((item) => item.mime.startsWith("image/")).length,
      },
      {
        label: "Videos",
        value: items.filter((item) => item.mime.startsWith("video/")).length,
      },
    ],
    [items, pageInfo.total]
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Media</span>
          <h1 className={styles.heading}>Media Library</h1>
          <p>Kelola asset visual, metadata, dan URL media untuk seluruh konten.</p>
        </div>

        <Button variant="secondary" onClick={() => void load(pageInfo.page)}>
          Refresh
        </Button>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((item) => (
          <div key={item.label} className={styles.statCard}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.controls}>
        <div className={styles.searchBlock}>
          <input
            placeholder="Search filename / title / alt"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
          <Button variant="primary" onClick={() => void load(1)}>
            Apply
          </Button>
        </div>

        <form onSubmit={handleUpload} className={styles.uploadForm}>
          <input
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <Button type="submit" variant="primary">
            Upload
          </Button>
        </form>
      </div>

      {loading ? (
        <div className={styles.emptyState}>Loading media library...</div>
      ) : (
        <div className={styles.grid}>
          {items.map((item) => (
            <div key={item.id} className={styles.card}>
              {item.mime && item.mime.startsWith("image/") ? (
                <img
                  src={item.url}
                  alt={item.filename}
                  onClick={() => openEdit(item)}
                />
              ) : (
                <div
                  className={styles.videoThumb}
                  onClick={() => openEdit(item)}
                >
                  <video src={item.url} />
                </div>
              )}

              <div className={styles.cardFooter}>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={() => void copyUrl(item.url)}
                    aria-label={`Copy URL ${item.filename}`}
                    title="Copy URL"
                  >
                    <FiCopy />
                  </button>
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.filename}`}
                    title="Edit"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className={styles.dangerIconButton}
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.filename}`}
                    title="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.pagination}>
        <Button
          variant="outline"
          size="sm"
          disabled={pageInfo.page <= 1}
          onClick={() => void load(pageInfo.page - 1)}
        >
          Prev
        </Button>
        <span>
          Page {pageInfo.page} / {pageInfo.totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={pageInfo.page >= pageInfo.totalPages}
          onClick={() => void load(pageInfo.page + 1)}
        >
          Next
        </Button>
      </div>

      {selected && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setSelected(null)}
            >
              x
            </button>

            <div className={styles.modalBody}>
              <div className={styles.modalPreview}>
                {selected.mime && selected.mime.startsWith("image/") ? (
                  <img src={selected.url} alt={selected.filename} />
                ) : (
                  <video src={selected.url} controls />
                )}
              </div>

              <div className={styles.metaForm}>
                <div className={styles.metaSummary}>
                  <strong>{selected.filename}</strong>
                  <span>{selected.mime}</span>
                </div>

                <label>Title</label>
                <input
                  value={editMeta.title}
                  onChange={(event) =>
                    setEditMeta((meta) => ({
                      ...meta,
                      title: event.target.value,
                    }))
                  }
                />

                <label>Alt</label>
                <input
                  value={editMeta.alt}
                  onChange={(event) =>
                    setEditMeta((meta) => ({
                      ...meta,
                      alt: event.target.value,
                    }))
                  }
                />

                <label>URL</label>
                <input
                  value={editMeta.url}
                  onChange={(event) =>
                    setEditMeta((meta) => ({
                      ...meta,
                      url: event.target.value,
                    }))
                  }
                />

                <div className={styles.metaFormActions}>
                  <button className={styles.save} onClick={() => void handleSaveMeta()}>
                    Simpan Perubahan
                  </button>

                  <button
                    className={styles.copy}
                    type="button"
                    onClick={() => void copyUrl(editMeta.url)}
                  >
                    Copy URL
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteTarget ? (
        <div className={styles.modal}>
          <div className={`${styles.modalInner} ${styles.confirmPanel}`}>
            <div className={styles.confirmHeader}>
              <div>
                <span className={styles.eyebrow}>Delete Asset</span>
                <h2>Hapus &quot;{deleteTarget.filename}&quot;?</h2>
              </div>
            </div>
            <p className={styles.confirmCopy}>
              Asset media ini akan dihapus dari library dan tidak bisa dipulihkan
              dari panel admin setelah tindakan dikonfirmasi.
            </p>
            <div className={styles.metaFormActions}>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleDelete(deleteTarget.id)}>
                Delete Asset
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {successMessage ? <div className={styles.successPopup}>{successMessage}</div> : null}
      {errorMessage ? (
        <Toast type="error" message={errorMessage} onClose={() => setErrorMessage("")} />
      ) : null}
    </div>
  );
}
