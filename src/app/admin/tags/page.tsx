"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import styles from "./TagsPage.module.scss";
import type { Tag, TagType } from "@/src/types/content";
import type { PaginationMeta, TagsListResponse } from "@/src/types/api";

type TagFilter = "all" | TagType;

const LIMIT = 10;

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: LIMIT,
  total: 0,
  totalPages: 1,
};

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TagFilter>("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);

  const [createModal, setCreateModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<TagType>("topic");

  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<TagType>("topic");

  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTag, setDeleteTag] = useState<Tag | null>(null);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function showSuccess(message: string) {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 1800);
  }

  function showError(message: string) {
    setErrorMessage(message);
  }

  async function loadTags(currentPage = page, searchTerm = debouncedSearch) {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(currentPage),
        limit: String(LIMIT),
      });

      if (searchTerm) query.append("search", searchTerm);

      const res = await fetch(`/api/tags?${query.toString()}`);
      const data: TagsListResponse = await res.json();

      setTags(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || EMPTY_PAGINATION);
    } catch (error) {
      console.error("Gagal memuat tags:", error);
      setTags([]);
      setPagination(EMPTY_PAGINATION);
    } finally {
      setLoading(false);
    }
  }

  function openEdit(tag: Tag) {
    setEditId(tag.id);
    setEditName(tag.name);
    setEditType(tag.type);
    setEditModal(true);
  }

  function openDelete(tag: Tag) {
    setDeleteTag(tag);
    setDeleteModal(true);
  }

  async function handleCreate() {
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, type: newType }),
      });

      if (!res.ok) {
        throw new Error("Gagal menambahkan tag");
      }

      setCreateModal(false);
      setNewName("");
      setNewType("topic");
      await loadTags(1, debouncedSearch);
      setPage(1);
      showSuccess("Tag baru berhasil ditambahkan.");
    } catch (error) {
      console.error(error);
      showError("Terjadi kesalahan saat menambahkan tag.");
    }
  }

  async function handleEdit() {
    if (!editId) return;

    const res = await fetch(`/api/tags/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, type: editType }),
    });

    if (!res.ok) {
      showError("Gagal update tag.");
      return;
    }

    setEditModal(false);
    await loadTags();
    showSuccess("Tag berhasil diperbarui.");
  }

  async function handleDelete() {
    if (!deleteTag) return;

    try {
      const res = await fetch(`/api/tags/${deleteTag.id}`, { method: "DELETE" });
      if (!res.ok) {
        showError("Gagal menghapus tag.");
        return;
      }

      setDeleteModal(false);
      setDeleteTag(null);
      await loadTags();
      showSuccess("Tag berhasil dihapus.");
    } catch (error) {
      console.error(error);
      showError("Terjadi kesalahan saat menghapus tag.");
    }
  }

  useEffect(() => {
    const handler = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function syncTags() {
      try {
        setLoading(true);
        const query = new URLSearchParams({
          page: String(page),
          limit: String(LIMIT),
        });

        if (debouncedSearch) query.append("search", debouncedSearch);

        const res = await fetch(`/api/tags?${query.toString()}`);
        const data: TagsListResponse = await res.json();

        if (!active) return;
        setTags(Array.isArray(data.data) ? data.data : []);
        setPagination(data.pagination || EMPTY_PAGINATION);
      } catch (error) {
        console.error("Gagal memuat tags:", error);
        if (!active) return;
        setTags([]);
        setPagination(EMPTY_PAGINATION);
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
  }, [page, debouncedSearch]);

  const filteredTags = useMemo(() => {
    return typeFilter === "all"
      ? tags
      : tags.filter((tag) => tag.type === typeFilter);
  }, [tags, typeFilter]);

  const stats = useMemo(
    () => [
      { label: "Visible Results", value: filteredTags.length },
      { label: "Topic Tags", value: tags.filter((tag) => tag.type === "topic").length },
      {
        label: "Location Tags",
        value: tags.filter((tag) => tag.type === "location").length,
      },
      { label: "Season Tags", value: tags.filter((tag) => tag.type === "season").length },
    ],
    [filteredTags.length, tags]
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Taxonomy</span>
          <h1>Tags</h1>
          <p>Kelola tag editorial untuk topik, lokasi, dan konteks musiman.</p>
        </div>

        <Button variant="primary" onClick={() => setCreateModal(true)}>
          Add Tag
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

      <div className={styles.toolbar}>
        <input
          type="text"
          placeholder="Cari nama tag..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className={styles.filterTabs}>
          {(["all", "topic", "location", "season"] as TagFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={typeFilter === item ? styles.filterActive : ""}
              onClick={() => setTypeFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        {loading ? (
          <div className={styles.emptyState}>Memuat tag...</div>
        ) : filteredTags.length === 0 ? (
          <div className={styles.emptyState}>Tidak ada tag yang cocok.</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>No</th>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Slug</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTags.map((tag, index) => (
                <tr key={tag.id}>
                  <td>{(page - 1) * LIMIT + index + 1}</td>
                  <td>#{tag.id}</td>
                  <td>
                    <div className={styles.primaryCell}>
                      <strong>{tag.name}</strong>
                      <span>Taxonomy asset</span>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.typeBadge} ${styles[tag.type]}`}>
                      {tag.type}
                    </span>
                  </td>
                  <td className={styles.slugCell}>{tag.slug}</td>
                  <td className={styles.actionCell}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(tag)}
                      className={styles.iconButton}
                      title="Edit"
                      ariaLabel={`Edit ${tag.name}`}
                    >
                      <FiEdit2 />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => openDelete(tag)}
                      className={styles.iconButton}
                      title="Delete"
                      ariaLabel={`Delete ${tag.name}`}
                    >
                      <FiTrash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className={styles.pagination}>
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage((current) => current - 1)}
        >
          Prev
        </Button>
        <span>
          Page {pagination.page} / {pagination.totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pagination.totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </Button>
      </div>

      {createModal ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>New Tag</span>
                <h3>Create Tag</h3>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Name</span>
                <input
                  type="text"
                  placeholder="Masukkan nama tag"
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                />
              </label>

              <label>
                <span>Type</span>
                <select
                  value={newType}
                  onChange={(event) => setNewType(event.target.value as TagType)}
                >
                  <option value="topic">Topic</option>
                  <option value="location">Location</option>
                  <option value="season">Season</option>
                </select>
              </label>
            </div>

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setCreateModal(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleCreate()}
                disabled={!newName.trim()}
              >
                Save Tag
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {editModal ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Update Tag</span>
                <h3>Edit Tag</h3>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Name</span>
                <input
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  placeholder="Nama tag"
                />
              </label>

              <label>
                <span>Type</span>
                <select
                  value={editType}
                  onChange={(event) => setEditType(event.target.value as TagType)}
                >
                  <option value="topic">Topic</option>
                  <option value="location">Location</option>
                  <option value="season">Season</option>
                </select>
              </label>
            </div>

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setEditModal(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleEdit()}
                disabled={!editName.trim()}
              >
                Update Tag
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteModal && deleteTag ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Delete Tag</span>
                <h3>Hapus &quot;{deleteTag.name}&quot;?</h3>
              </div>
            </div>

            <p className={styles.modalCopy}>
              Tag akan dihapus permanen dari taxonomy editor. Tindakan ini tidak bisa
              dibatalkan.
            </p>

            <div className={styles.modalActions}>
              <Button
                variant="secondary"
                onClick={() => {
                  setDeleteModal(false);
                  setDeleteTag(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleDelete()}>
                Delete Tag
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
