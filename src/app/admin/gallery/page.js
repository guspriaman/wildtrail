// 'use client'

// import { useState, useEffect } from 'react'
// import styles from './gallery.module.scss'

// export default function GalleryPage() {
//   const [items, setItems] = useState([])
//   const [loading, setLoading] = useState(false)
//   const [file, setFile] = useState(null)

//   // Ambil data gallery
//   const fetchGallery = async () => {
//     setLoading(true)
//     const res = await fetch('/api/gallery/list')
//     const data = await res.json()
//     setItems(data)
//     setLoading(false)
//   }

//   useEffect(() => {
//     fetchGallery()
//   }, [])

//   // Upload file baru
//   const handleUpload = async (e) => {
//     e.preventDefault()

//     if (!file) return alert('Silakan pilih file!')

//     const formData = new FormData()
//     formData.append('file', file)

//     const res = await fetch('/api/gallery/upload', {
//       method: 'POST',
//       body: formData
//     })

//     if (res.ok) {
//       alert('Upload berhasil!')
//       fetchGallery()
//     } else {
//       alert('Upload gagal!')
//     }
//   }

//   // Hapus file
//   const handleDelete = async (id) => {
//     if (!confirm('Hapus gambar ini?')) return

//     const res = await fetch('/api/gallery/delete', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ id })
//     })

//     if (res.ok) {
//       fetchGallery()
//     } else {
//       alert('Gagal menghapus file!')
//     }
//   }

//   return (
//     <div className={styles.wrapper}>
//       <h1>Media Gallery</h1>

//       {/* Upload */}
//       <form className={styles.uploadBox} onSubmit={handleUpload}>
//         <input
//           type="file"
//           accept="image/*"
//           onChange={(e) => setFile(e.target.files[0])}
//         />
//         <button type="submit">Upload</button>
//       </form>

//       {/* Loader */}
//       {loading && <p>Loading...</p>}

//       {/* Gallery */}
//       <div className={styles.grid}>
//         {items?.map((item) => (
//           <div className={styles.card} key={item.id}>
//             <img src={item.url} alt={item.filename} />

//             <div className={styles.info}>
//               <p>{item.filename}</p>
//               <button onClick={() => handleDelete(item.id)}>Hapus</button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   )
// }






"use client";

import { useEffect, useState, useRef } from "react";
import styles from "./gallery.module.scss";

export default function GalleryAdminPage() {
  const [items, setItems] = useState([]);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    perPage: 24,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [selected, setSelected] = useState(null); // untuk preview / edit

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

  const handleApplyFilter = () => {
    load(1);
  };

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
      alert("Upload sukses");
      load(1);
      setFile(null);
    } else alert("Upload gagal: " + (json.error || "unknown"));
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus media ini?")) return;
    const res = await fetch("/api/gallery/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const json = await res.json();
    if (json.success) load(pageInfo.page);
    else alert("Gagal hapus");
  };

  const openEdit = (item) => {
    setSelected(item);
    setEditMeta({
      title: item.title || "",
      alt: item.alt || "",
      url: item.url || "",
    });
  };

  const handleSaveMeta = async () => {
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

    const json = await res.json();

    if (json.success) {
      alert("Metadata disimpan");
      setSelected(null);
      load(pageInfo.page);
    } else {
      alert("Gagal simpan");
    }
  };

  // const copyUrl = async (url) => {
  //   await navigator.clipboard.writeText(window.location.origin + url);
  //   alert("URL disalin ke clipboard");
  // };
  const copyUrl = async (url) => {
    const finalUrl = url.startsWith("http")
      ? url
      : window.location.origin + url;

    await navigator.clipboard.writeText(finalUrl);
    alert("URL disalin");
  };

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.heading}>Media Library</h1>

      <div className={styles.controls}>
        <div>
          <input
            placeholder="Search filename / title / alt"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
          <button onClick={handleApplyFilter}>Apply</button>
        </div>

        <form onSubmit={handleUpload} className={styles.uploadForm}>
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
              {it.mime && it.mime.startsWith("image/") ? (
                <img
                  src={it.url}
                  alt={it.filename}
                  onClick={() => openEdit(it)}
                />
              ) : (
                <div className={styles.videoThumb} onClick={() => openEdit(it)}>
                  <video src={it.url} />
                </div>
              )}

              <div className={styles.cardFooter}>
                <div className={styles.filename}>{it.filename}</div>
                <div className={styles.actions}>
                  <button onClick={() => copyUrl(it.url)}>Copy URL</button>
                  <button onClick={() => openEdit(it)}>Edit</button>
                  <button onClick={() => handleDelete(it.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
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

      {/* Modal edit */}
      {selected && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button className={styles.close} onClick={() => setSelected(null)}>
              ×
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
                  onChange={(e) =>
                    setEditMeta((m) => ({ ...m, title: e.target.value }))
                  }
                />

                <label>Alt</label>
                <input
                  value={editMeta.alt}
                  onChange={(e) =>
                    setEditMeta((m) => ({ ...m, alt: e.target.value }))
                  }
                />

                <label>URL</label>
                <input
                  value={editMeta.url}
                  onChange={(e) =>
                    setEditMeta((m) => ({ ...m, url: e.target.value }))
                  }
                />

                <div className={styles.metaFormActions}>
                  <button className={styles.save} onClick={handleSaveMeta}>
                    Simpan Perubahan
                  </button>

                  <button
                    className={styles.copy}
                    type="button"
                    onClick={() => copyUrl(editMeta.url)}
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
