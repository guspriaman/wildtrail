"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import styles from "./StoryCategoriesPage.module.scss";
import type { StoryCategory } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

function generateSlug(name = ""): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function StoryCategoriesPage() {
  const [categories, setCategories] = useState<StoryCategory[]>([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [createModal, setCreateModal] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<StoryCategory | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");

  const [deleteCategory, setDeleteCategory] = useState<StoryCategory | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const categoriesPerPage = 8;

  function showSuccess(message: string) {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 1800);
  }

  function showError(message: string) {
    setErrorMessage(message);
  }

  async function fetchCategories() {
    try {
      setLoading(true);
      const res = await fetch("/api/story-categories");
      const data: StoryCategory[] = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchCategories();
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    setSlug(generateSlug(value));
  }

  async function handleAdd() {
    if (!name.trim()) return showError("Name wajib diisi");

    const res = await fetch("/api/story-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });

    const result: ApiErrorResponse = await res.json();
    if (result.error) return showError(result.error);

    await fetchCategories();
    setName("");
    setSlug("");
    setCreateModal(false);
    setCurrentPage(1);
    showSuccess("Story category berhasil ditambahkan.");
  }

  function openEdit(category: StoryCategory) {
    setEditCategory(category);
    setEditName(category.name);
    setEditSlug(category.slug);
    setIsEditOpen(true);
  }

  function handleEditNameChange(value: string) {
    setEditName(value);
    setEditSlug(generateSlug(value));
  }

  async function handleEditSubmit() {
    if (!editName.trim() || !editCategory) return showError("Name wajib diisi");

    const res = await fetch(`/api/story-categories/${editCategory.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, slug: editSlug }),
    });

    const result: ApiErrorResponse = await res.json();
    if (result.error) return showError(result.error);

    setCategories((prev) =>
      prev.map((category) =>
        category.id === editCategory.id
          ? { ...category, name: editName, slug: editSlug }
          : category
      )
    );

    setIsEditOpen(false);
    setEditCategory(null);
    showSuccess("Story category berhasil diperbarui.");
  }

  async function handleDelete() {
    if (!deleteCategory) return;

    const res = await fetch(`/api/story-categories/${deleteCategory.id}`, {
      method: "DELETE",
    });

    const result: ApiErrorResponse = await res.json();
    if (result.error) return showError(result.error);

    setCategories((prev) =>
      prev.filter((category) => category.id !== deleteCategory.id)
    );
    setDeleteCategory(null);
    showSuccess("Story category berhasil dihapus.");
  }

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const query = search.trim().toLowerCase();
      return (
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query)
      );
    });
  }, [categories, search]);

  const stats = useMemo(
    () => [
      { label: "Total Story Categories", value: categories.length },
      { label: "Visible Results", value: filteredCategories.length },
      {
        label: "Short Slugs",
        value: categories.filter((category) => category.slug.length <= 10).length,
      },
      {
        label: "Long Slugs",
        value: categories.filter((category) => category.slug.length > 10).length,
      },
    ],
    [categories, filteredCategories.length]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / categoriesPerPage)
  );
  const startIndex = (currentPage - 1) * categoriesPerPage;
  const currentCategories = filteredCategories.slice(
    startIndex,
    startIndex + categoriesPerPage
  );

  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Taxonomy</span>
          <h1>Story Categories</h1>
          <p>Atur kelompok kategori untuk stories, reels, dan konten visual singkat.</p>
        </div>

        <Button variant="primary" onClick={() => setCreateModal(true)}>
          Add Story Category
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
          placeholder="Cari story category atau slug"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      <div className={styles.tableWrapper}>
        {loading ? (
          <div className={styles.emptyState}>Memuat story categories...</div>
        ) : currentCategories.length === 0 ? (
          <div className={styles.emptyState}>Tidak ada story category yang cocok.</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Slug</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentCategories.map((category, index) => (
                <tr key={category.id}>
                  <td>{startIndex + index + 1}</td>
                  <td>
                    <div className={styles.primaryCell}>
                      <strong>{category.name}</strong>
                      <span>Visual storytelling bucket</span>
                    </div>
                  </td>
                  <td className={styles.slugCell}>{category.slug}</td>
                  <td className={styles.actionCell}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(category)}
                      className={styles.iconButton}
                      title="Edit"
                      ariaLabel={`Edit ${category.name}`}
                    >
                      <FiEdit2 />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteCategory(category)}
                      className={styles.iconButton}
                      title="Delete"
                      ariaLabel={`Delete ${category.name}`}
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

      {totalPages > 1 ? (
        <div className={styles.pagination}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </Button>
          <span>
            Page {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      ) : null}

      {createModal ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>New Story Category</span>
                <h2>Create Story Category</h2>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Name</span>
                <input
                  placeholder="Category name"
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                />
              </label>

              <label>
                <span>Slug</span>
                <input value={slug} disabled />
              </label>
            </div>

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setCreateModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => void handleAdd()} disabled={!name.trim()}>
                Save Category
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {isEditOpen ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Update Story Category</span>
                <h2>Edit Story Category</h2>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Name</span>
                <input
                  value={editName}
                  onChange={(event) => handleEditNameChange(event.target.value)}
                />
              </label>

              <label>
                <span>Slug</span>
                <input value={editSlug} disabled />
              </label>
            </div>

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleEditSubmit()}
                disabled={!editName.trim()}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteCategory ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Delete Story Category</span>
                <h2>Hapus &quot;{deleteCategory.name}&quot;?</h2>
              </div>
            </div>

            <p className={styles.modalCopy}>
              Story category akan dihapus dari taxonomy stories. Tindakan ini tidak
              bisa dibatalkan.
            </p>

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setDeleteCategory(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleDelete()}>
                Delete Category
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
