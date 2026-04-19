/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Toast from "@/src/components/Toast/Toast";
import { FiCopy } from "react-icons/fi";
import styles from "./GalleryPicker.module.scss";
import type { MediaLibraryItem } from "@/src/types/content";
import type { GalleryListResponse, GalleryMutationResponse } from "@/src/types/api";

const DEFAULT_PER_PAGE = 24;

type GalleryPickerMode = "admin" | "select";

interface GalleryPickerProps {
  mode?: GalleryPickerMode;
  onSelect?: (item: MediaLibraryItem) => void;
}

type GalleryPickerPageInfo = {
  page: number;
  perPage: number;
  totalPages: number;
};

export default function GalleryPicker({
  mode = "admin",
  onSelect,
}: GalleryPickerProps) {
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [pageInfo, setPageInfo] = useState<GalleryPickerPageInfo>({
    page: 1,
    perPage: DEFAULT_PER_PAGE,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");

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
      setPageInfo({
        page: json.pagination.page,
        perPage: json.pagination.perPage,
        totalPages: json.pagination.totalPages,
      });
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
        setPageInfo({
          page: json.pagination.page,
          perPage: json.pagination.perPage,
          totalPages: json.pagination.totalPages,
        });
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
    if (!file) {
      setToast({ type: "error", message: "Pilih file dulu." });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/gallery/upload", {
      method: "POST",
      body: formData,
    });
    const json: GalleryMutationResponse = await res.json();
    if (json.success) {
      await load(1);
      setFile(null);
      setToast({ type: "success", message: "Upload berhasil." });
    }
  }

  async function copyUrl(url: string) {
    const finalUrl = url.startsWith("http")
      ? url
      : window.location.origin + url;

    await navigator.clipboard.writeText(finalUrl);
    setToast({ type: "success", message: "URL disalin." });
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <input
            placeholder="Search media..."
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

        <form onSubmit={handleUpload} className={styles.upload}>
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
              {item.mime.startsWith("video/") ? (
                <video src={item.url} muted playsInline />
              ) : (
                <img src={item.url} alt={item.filename} />
              )}

              <div className={styles.cardFooter}>
                <div className={styles.filename}>{item.filename}</div>

                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={() => void copyUrl(item.url)}
                    aria-label={`Copy URL ${item.filename}`}
                    title="Copy URL"
                  >
                    <FiCopy />
                  </button>

                  {mode === "select" && (
                    <button
                      className={styles.primary}
                      onClick={() => onSelect?.(item)}
                    >
                      Select
                    </button>
                  )}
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
