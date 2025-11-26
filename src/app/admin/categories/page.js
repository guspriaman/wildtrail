'use client';

import { useEffect, useState } from 'react';
import styles from './category.module.scss';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  // Fetch categories
  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  // Add category
  async function handleAdd() {
    if (!name.trim() || !slug.trim()) {
      alert("Name dan slug wajib diisi");
      return;
    }

    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug }),
    });

    const result = await res.json();

    if (result.error) {
      alert(result.error);
      return;
    }

    // update UI
    setCategories([
      ...categories,
      { id: Date.now(), name, slug } // UI only
    ]);

    setName('');
    setSlug('');
  }

  return (
    <div className={styles.container}>
      <h1>Categories</h1>

      {/* FORM ADD CATEGORY */}
      <div className={styles.addRow}>
        <input
          type="text"
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Slug (contoh: travel-guide)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />

        <button onClick={handleAdd}>Add</button>
      </div>

      {/* TABLE */}
      <div className={styles.tableWrapper}>
        {categories.length === 0 ? (
          <div className={styles.emptyState}>No categories yet.</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Slug</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((cat, idx) => (
                <tr key={cat.id || idx}>
                  <td>{idx + 1}</td>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                </tr>
              ))}
            </tbody>

          </table>
        )}
      </div>
    </div>
  );
}
