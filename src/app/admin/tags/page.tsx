"use client";

import { useEffect, useState } from "react";
import styles from "./TagsPage.module.scss";
import type { Tag, TagType } from "@/src/types/content";
import type { ApiErrorResponse, PaginationMeta, TagsListResponse } from "@/src/types/api";

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<TagType>("topic");

  const [createModal, setCreateModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<TagType>("topic");

  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const limit = 10;

  function openEdit(tag: Tag) {
    setEditId(tag.id);
    setEditName(tag.name);
    setEditType(tag.type);
    setEditModal(true);
  }

  async function loadTags(
    currentPage = page,
    searchTerm = debouncedSearch
  ) {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(currentPage),
        limit: String(limit),
      });
      if (searchTerm) query.append("search", searchTerm);

      const res = await fetch(`/api/tags?${query.toString()}`);
      const data: TagsListResponse = await res.json();

      setTags(Array.isArray(data.data) ? data.data : []);
      setPagination(
        data.pagination || { page: 1, limit, total: 0, totalPages: 1 }
      );
    } catch (error) {
      console.error("Gagal memuat tags:", error);
      setTags([]);
    } finally {
      setLoading(false);
    }
  }

  async function submitEdit() {
    if (!editId) return;

    const res = await fetch(`/api/tags/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        type: editType,
      }),
    });

    if (!res.ok) return alert("Gagal update");

    setEditModal(false);
    await loadTags();
  }

  async function handleCreate(event?: { preventDefault(): void }) {
    event?.preventDefault();

    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, type: newType }),
      });

      if (!res.ok) throw new Error("Gagal menambahkan tag");

      setCreateModal(false);
      setNewName("");
      setNewType("topic");
      await loadTags();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menambahkan tag.");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/tags/${deleteId}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Gagal menghapus tag!");
        setShowModal(false);
        return;
      }
      setShowModal(false);
      setShowSuccess(true);
      await loadTags();
      setTimeout(() => setShowSuccess(false), 1500);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menghapus tag.");
      setShowModal(false);
    }
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);

    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function syncTags() {
      try {
        setLoading(true);
        const query = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (debouncedSearch) query.append("search", debouncedSearch);

        const res = await fetch(`/api/tags?${query.toString()}`);
        const data: TagsListResponse = await res.json();

        if (!active) return;
        setTags(Array.isArray(data.data) ? data.data : []);
        setPagination(
          data.pagination || { page: 1, limit, total: 0, totalPages: 1 }
        );
      } catch (error) {
        console.error("Gagal memuat tags:", error);
        if (!active) return;
        setTags([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void syncTags();

    return () => {
      active = false;
    };
  }, [page, debouncedSearch, limit]);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Daftar Tags</h1>

      <div className={styles.headerRow}>
        <input
          type="text"
          placeholder="Search tags..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={styles.searchInput}
        />

        <button
          className={styles.btnCreate}
          onClick={() => setCreateModal(true)}
        >
          + Tambah Tag
        </button>
      </div>

      <div className={styles.tableWrapper}>
        {loading ? (
          <p className={styles.empty}>Memuat data...</p>
        ) : tags.length === 0 ? (
          <p className={styles.empty}>Tidak ada tag.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>No</th>
                <th>ID</th>
                <th>Nama Tag</th>
                <th>Tipe</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tags.map((tag, index) => (
                <tr key={tag.id}>
                  <td>{(page - 1) * limit + index + 1}</td>
                  <td>{tag.id}</td>
                  <td>{tag.name}</td>
                  <td>{tag.type}</td>
                  <td>
                    <button
                      onClick={() => openEdit(tag)}
                      className={styles.btnEdit}
                    >
                      Edit
                    </button>

                    <button
                      className={styles.btnDelete}
                      onClick={() => {
                        setDeleteId(tag.id);
                        setShowModal(true);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className={styles.pagination}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>
        <span>
          Page {pagination.page} / {pagination.totalPages}
        </span>
        <button
          disabled={page >= pagination.totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Hapus Tag?</h3>
            <p>Data tidak bisa dikembalikan setelah dihapus.</p>
            <div className={styles.modalButtons}>
              <button
                className={styles.cancel}
                onClick={() => setShowModal(false)}
              >
                Batal
              </button>
              <button className={styles.confirm} onClick={() => void confirmDelete()}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {editModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.editModal}>
            <h3>Edit Tag</h3>

            <input
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              placeholder="Nama tag"
            />

            <select
              value={editType}
              onChange={(event) => setEditType(event.target.value as TagType)}
            >
              <option value="topic">Topic</option>
              <option value="location">Location</option>
              <option value="season">Season</option>
            </select>

            <div className={styles.modalButtons}>
              <button
                className={styles.cancel}
                onClick={() => setEditModal(false)}
              >
                Batal
              </button>

              <button className={styles.confirm} onClick={() => void submitEdit()}>
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {createModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.editModal}>
            <h3>Tambah Tag Baru</h3>

            <input
              type="text"
              placeholder="Masukkan nama tag"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />

            <select
              value={newType}
              onChange={(event) => setNewType(event.target.value as TagType)}
            >
              <option value="topic">Topic</option>
              <option value="location">Location</option>
              <option value="season">Season</option>
            </select>

            <div className={styles.modalButtons}>
              <button
                className={styles.cancel}
                onClick={() => setCreateModal(false)}
              >
                Batal
              </button>

              <button className={styles.confirm} onClick={() => void handleCreate()}>
                Tambah Tag
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuccess && <div className={styles.successPopup}>Berhasil!</div>}
    </div>
  );
}
