"use client";

import { useEffect, useState } from "react";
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
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<StoryCategory | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");

  const categoriesPerPage = 8;

  async function fetchCategories() {
    const res = await fetch("/api/story-categories");
    const data: StoryCategory[] = await res.json();
    setCategories(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      const res = await fetch("/api/story-categories");
      const data: StoryCategory[] = await res.json();
      if (active) {
        setCategories(Array.isArray(data) ? data : []);
      }
    }

    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    setSlug(generateSlug(value));
  }

  async function handleAdd() {
    if (!name.trim()) return alert("Name wajib diisi");

    const res = await fetch("/api/story-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });

    const result: ApiErrorResponse = await res.json();
    if (result.error) return alert(result.error);

    await fetchCategories();
    setName("");
    setSlug("");
  }

  async function handleDelete(id: number) {
    if (!confirm("Yakin ingin menghapus category ini?")) return;

    const res = await fetch(`/api/story-categories/${id}`, {
      method: "DELETE",
    });

    const result: ApiErrorResponse = await res.json();
    if (result.error) return alert(result.error);

    setCategories((prev) => prev.filter((category) => category.id !== id));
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
    if (!editName.trim() || !editCategory) return alert("Name wajib diisi");

    const res = await fetch(`/api/story-categories/${editCategory.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, slug: editSlug }),
    });

    const result: ApiErrorResponse = await res.json();
    if (result.error) return alert(result.error);

    setCategories((prev) =>
      prev.map((category) =>
        category.id === editCategory.id
          ? { ...category, name: editName, slug: editSlug }
          : category
      )
    );

    setIsEditOpen(false);
    setEditCategory(null);
  }

  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      category.slug.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / categoriesPerPage);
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
    <div className={styles.container}>
      <h1>Story Categories</h1>

      <div className={styles.addRow}>
        <input
          placeholder="Category Name"
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
        />

        <input placeholder="Slug otomatis" value={slug} disabled />

        <button onClick={() => void handleAdd()}>Add</button>
      </div>

      <div className={styles.searchRow}>
        <input
          placeholder="Search..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      <div className={styles.tableWrapper}>
        {filteredCategories.length === 0 ? (
          <div className={styles.emptyState}>No categories found.</div>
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
                  <td>{category.name}</td>
                  <td>{category.slug}</td>
                  <td>
                    <button
                      className={styles.editBtn}
                      onClick={() => openEdit(category)}
                    >
                      Edit
                    </button>

                    <button
                      className={styles.deleteBtn}
                      onClick={() => void handleDelete(category.id)}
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

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              onClick={() => goToPage(index + 1)}
              className={currentPage === index + 1 ? styles.activePage : ""}
            >
              {index + 1}
            </button>
          ))}

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}

      {isEditOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Edit Story Category</h2>

            <input
              value={editName}
              onChange={(event) => handleEditNameChange(event.target.value)}
            />

            <input value={editSlug} disabled />

            <div className={styles.modalActions}>
              <button onClick={() => void handleEditSubmit()}>Save</button>
              <button
                onClick={() => setIsEditOpen(false)}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
