"use client";

import { useEffect, useState } from "react";
import styles from "./storyCategories.module.scss";

const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export default function StoryCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const categoriesPerPage = 8;

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");

  /* ================= FETCH ================= */
  const fetchCategories = async () => {
    const res = await fetch("/api/story-categories");
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  /* ================= ADD ================= */
  const handleNameChange = (value) => {
    setName(value);
    setSlug(generateSlug(value));
  };

  async function handleAdd() {
    if (!name.trim()) return alert("Name wajib diisi");

    const res = await fetch("/api/story-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });

    const result = await res.json();
    if (result.error) return alert(result.error);

    fetchCategories();
    setName("");
    setSlug("");
  }

  /* ================= DELETE ================= */
  async function handleDelete(id) {
    if (!confirm("Yakin ingin menghapus category ini?")) return;

    const res = await fetch(`/api/story-categories/${id}`, {
      method: "DELETE",
    });

    const result = await res.json();
    if (result.error) return alert(result.error);

    setCategories(categories.filter((cat) => cat.id !== id));
  }

  /* ================= EDIT ================= */
  const openEdit = (cat) => {
    setEditCategory(cat);
    setEditName(cat.name);
    setEditSlug(cat.slug);
    setIsEditOpen(true);
  };

  const handleEditNameChange = (value) => {
    setEditName(value);
    setEditSlug(generateSlug(value));
  };

  const handleEditSubmit = async () => {
    if (!editName.trim()) return alert("Name wajib diisi");

    const res = await fetch(`/api/story-categories/${editCategory.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, slug: editSlug }),
    });

    const result = await res.json();
    if (result.error) return alert(result.error);

    setCategories(
      categories.map((cat) =>
        cat.id === editCategory.id
          ? { ...cat, name: editName, slug: editSlug }
          : cat
      )
    );

    setIsEditOpen(false);
    setEditCategory(null);
  };

  /* ================= FILTER ================= */
  const filteredCategories = categories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(search.toLowerCase()) ||
      cat.slug.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / categoriesPerPage);
  const startIndex = (currentPage - 1) * categoriesPerPage;
  const currentCategories = filteredCategories.slice(
    startIndex,
    startIndex + categoriesPerPage
  );

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className={styles.container}>
      <h1>Story Categories</h1>

      {/* ADD */}
      <div className={styles.addRow}>
        <input
          placeholder="Category Name"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
        />

        <input placeholder="Slug otomatis" value={slug} disabled />

        <button onClick={handleAdd}>Add</button>
      </div>

      {/* SEARCH */}
      <div className={styles.searchRow}>
        <input
          placeholder="Search..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* TABLE */}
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
              {currentCategories.map((cat, idx) => (
                <tr key={cat.id}>
                  <td>{startIndex + idx + 1}</td>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                  <td>
                    <button
                      className={styles.editBtn}
                      onClick={() => openEdit(cat)}
                    >
                      Edit
                    </button>

                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(cat.id)}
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

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => goToPage(i + 1)}
              className={currentPage === i + 1 ? styles.activePage : ""}
            >
              {i + 1}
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

      {/* EDIT MODAL */}
      {isEditOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Edit Story Category</h2>

            <input
              value={editName}
              onChange={(e) => handleEditNameChange(e.target.value)}
            />

            <input value={editSlug} disabled />

            <div className={styles.modalActions}>
              <button onClick={handleEditSubmit}>Save</button>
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
