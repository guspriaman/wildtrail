'use client';

import React, { useEffect, useState } from "react";
import styles from "./editTag.module.scss";

export default function EditTagPage({ params }) {
  // ⛔ params adalah Promise jika reactCompiler:true, jangan akses langsung
  const { id } = React.use(params); // Ambil ID dari params dengan React.use()

  const [name, setName] = useState("");
  const [type, setType] = useState("topic");
  const [loading, setLoading] = useState(true);

  // Load data tag berdasarkan ID
  async function loadTag() {
    try {
      setLoading(true);
      const res = await fetch(`/api/tags/${id}`);
      const data = await res.json();

      setName(data.name || "");
      setType(data.type || "topic");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadTag();
  }, [id]);

  // Update tag
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`/api/tags/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("UPDATE FAILED:", text);
        alert("Gagal update tag");
        return;
      }

      alert("Tag berhasil diperbarui.");
      window.location.href = "/admin/tags";
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat update tag.");
    }
  };

  if (loading) {
    return <p className={styles.loading}>Memuat data tag...</p>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Edit Tag</h1>

      <form className={styles.form} onSubmit={handleUpdate}>
        <div className={styles.formGroup}>
          <label>Nama Tag</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label>Tipe Tag</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="topic">Topic</option>
            <option value="location">Location</option>
            <option value="season">Season</option>
          </select>
        </div>

        <button type="submit" className={styles.button}>
          Update Tag
        </button>
      </form>
    </div>
  );
}
