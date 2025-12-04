"use client";

import { useEffect, useState } from "react";
import styles from "./mediaPicker.module.scss";

/**
 * Props:
 * - onSelect(media)  => callback saat pilih media
 * - single (bool) => pilih satu atau multi
 */
export default function MediaPicker({ onSelect = () => {}, single = true }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async (p = 1) => {
    setLoading(true);
    const res = await fetch(`/api/gallery/list?page=${p}&perPage=48&q=${encodeURIComponent(q)}`);
    const json = await res.json();
    if (json.success) {
      setItems(json.data);
      setPage(json.pagination.page);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (open) load(1);
  }, [open]);

  const choose = (item) => {
    onSelect(item);
    if (single) setOpen(false);
  };

  return (
    <>
      <button onClick={() => setOpen(true)}>Open Media Library</button>

      {open && (
        <div className={styles.modal}>
          <div className={styles.inner}>
            <button className={styles.close} onClick={() => setOpen(false)}>×</button>

            <div style={{ marginBottom: 8 }}>
              <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
              <button onClick={() => load(1)}>Search</button>
            </div>

            <div className={styles.grid}>
              {loading ? <div>Loading...</div> : items.map(it => (
                <div key={it.id} className={styles.card} onClick={() => choose(it)}>
                  {it.mime && it.mime.startsWith("image/") ? <img src={it.url} alt={it.filename} /> : <div className={styles.video}>Video</div>}
                  <div className={styles.filename}>{it.filename}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={() => load(page > 1 ? page - 1 : 1)}>Prev</button>
              <button onClick={() => load(page + 1)}>Next</button>
              <button onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
