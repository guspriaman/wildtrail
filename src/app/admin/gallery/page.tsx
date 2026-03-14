/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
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
    if (!file) return alert("Pilih file dulu");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/gallery/upload", {
      method: "POST",
      body: formData,
    });
    const json: GalleryMutationResponse = await res.json();
    if (json.success) {
      alert("Upload sukses");
      await load(1);
      setFile(null);
    } else {
      alert("Upload gagal: " + (json.error || "unknown"));
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Hapus media ini?")) return;
    const res = await fetch("/api/gallery/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id } satisfies GalleryDeleteBody),
    });
    const json: GalleryMutationResponse = await res.json();
    if (json.success) {
      await load(pageInfo.page);
    } else {
      alert("Gagal hapus");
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
      alert("URL harus relative (contoh: /uploads/image.jpg)");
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
      alert("Metadata disimpan");
      setSelected(null);
      await load(pageInfo.page);
    } else {
      alert("Gagal simpan");
    }
  }

  async function copyUrl(url: string) {
    const finalUrl = url.startsWith("http")
      ? url
      : window.location.origin + url;

    await navigator.clipboard.writeText(finalUrl);
    alert("URL disalin");
  }

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.heading}>Media Library</h1>

      <div className={styles.controls}>
        <div>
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
          <button onClick={() => void load(1)}>Apply</button>
        </div>

        <form onSubmit={handleUpload} className={styles.uploadForm}>
          <input
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <button type="submit">Upload</button>
        </form>
      </div>

      {loading ? (
        <p>Loading...</p>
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
                <div className={styles.filename}>{item.filename}</div>
                <div className={styles.actions}>
                  <button onClick={() => void copyUrl(item.url)}>Copy URL</button>
                  <button onClick={() => openEdit(item)}>Edit</button>
                  <button onClick={() => void handleDelete(item.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.pagination}>
        <button
          disabled={pageInfo.page <= 1}
          onClick={() => void load(pageInfo.page - 1)}
        >
          Prev
        </button>
        <span>
          {pageInfo.page} / {pageInfo.totalPages}
        </span>
        <button
          disabled={pageInfo.page >= pageInfo.totalPages}
          onClick={() => void load(pageInfo.page + 1)}
        >
          Next
        </button>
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
              {selected.mime && selected.mime.startsWith("image/") ? (
                <img
                  src={selected.url}
                  alt={selected.filename}
                  style={{ maxWidth: "100%" }}
                />
              ) : (
                <video
                  src={selected.url}
                  controls
                  style={{ maxWidth: "100%" }}
                />
              )}

              <div className={styles.metaForm}>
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
    </div>
  );
}
