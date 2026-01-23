"use client";

import { useEffect, useState } from "react";
import styles from "./GalleryPicker.module.scss";
export default function GalleryPicker({
  mode = "admin", // admin | select
  onSelect,
}) {
  const [items, setItems] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    perPage: 24,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [selected, setSelected] = useState(null);

  const [editMeta, setEditMeta] = useState({
    title: "",
    alt: "",
    url: "",
  });

  const load = async (page = 1) => {
    setLoading(true);
    const res = await fetch(
      `/api/gallery/list?page=${page}&perPage=${
        pageInfo.perPage
      }&q=${encodeURIComponent(q)}&type=${type}`
    );
    const json = await res.json();
    if (json.success) {
      setItems(json.data);
      setPageInfo(json.pagination);
    }
    setLoading(false);
  };

  useEffect(() => {
    load(1);
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Pilih file dulu");

    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/gallery/upload", {
      method: "POST",
      body: fd,
    });
    const json = await res.json();
    if (json.success) {
      load(1);
      setFile(null);
    }
  };

  const copyUrl = async (url) => {
    const finalUrl = url.startsWith("http")
      ? url
      : window.location.origin + url;

    await navigator.clipboard.writeText(finalUrl);
    alert("URL disalin");
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <input
            placeholder="Search media..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
          <button onClick={() => load(1)}>Apply</button>
        </div>

        <form onSubmit={handleUpload} className={styles.upload}>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <button type="submit">Upload</button>
        </form>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className={styles.grid}>
          {items.map((it) => (
            <div key={it.id} className={styles.card}>
              <img src={it.url} alt={it.filename} />

              <div className={styles.cardFooter}>
                <div className={styles.filename}>{it.filename}</div>

                <div className={styles.actions}>
                  <button
                    className={styles.secondary}
                    onClick={() => copyUrl(it.url)}
                  >
                    Copy URL
                  </button>

                  {mode === "admin" && (
                    <button
                      className={styles.primary}
                      onClick={() => setSelected(it)}
                    >
                      Edit
                    </button>
                  )}

                  {mode === "select" && (
                    <button
                      className={styles.primary}
                      onClick={() => onSelect(it)}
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

      {/* pagination */}
      <div className={styles.pagination}>
        <button
          disabled={pageInfo.page <= 1}
          onClick={() => load(pageInfo.page - 1)}
        >
          Prev
        </button>
        <span>
          {pageInfo.page} / {pageInfo.totalPages}
        </span>
        <button
          disabled={pageInfo.page >= pageInfo.totalPages}
          onClick={() => load(pageInfo.page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
