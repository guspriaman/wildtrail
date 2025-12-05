// "use client";

// import { useEffect, useState } from 'react';
// import styles from './category.module.scss';

// export default function CategoriesPage() {
//   const [categories, setCategories] = useState([]);
//   const [name, setName] = useState('');
//   const [slug, setSlug] = useState('');
//   const [search, setSearch] = useState(''); // search query

//   // Pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const categoriesPerPage = 8;

//   // Fetch categories
//   useEffect(() => {
//     fetch('/api/categories')
//       .then(res => res.json())
//       .then(data => setCategories(data));
//   }, []);

//   // Add category
//   async function handleAdd() {
//     if (!name.trim() || !slug.trim()) {
//       alert("Name dan slug wajib diisi");
//       return;
//     }

//     const res = await fetch('/api/categories', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ name, slug }),
//     });

//     const result = await res.json();

//     if (result.error) {
//       alert(result.error);
//       return;
//     }

//     setCategories([
//       ...categories,
//       { id: Date.now(), name, slug } // UI only
//     ]);

//     setName('');
//     setSlug('');
//   }

//   // Filter categories berdasarkan search
//   const filteredCategories = categories.filter(cat =>
//     cat.name.toLowerCase().includes(search.toLowerCase()) ||
//     cat.slug.toLowerCase().includes(search.toLowerCase())
//   );

//   // Pagination logic
//   const totalPages = Math.ceil(filteredCategories.length / categoriesPerPage);
//   const startIndex = (currentPage - 1) * categoriesPerPage;
//   const currentCategories = filteredCategories.slice(startIndex, startIndex + categoriesPerPage);

//   const goToPage = (page) => {
//     if (page < 1 || page > totalPages) return;
//     setCurrentPage(page);
//   };

//   return (
//     <div className={styles.container}>
//       <h1>Categories</h1>

//       {/* FORM ADD CATEGORY */}
//       <div className={styles.addRow}>
//         <input
//           type="text"
//           placeholder="Category Name"
//           value={name}
//           onChange={(e) => setName(e.target.value)}
//         />
//         <input
//           type="text"
//           placeholder="Slug (contoh: travel-guide)"
//           value={slug}
//           onChange={(e) => setSlug(e.target.value)}
//         />
//         <button onClick={handleAdd}>Add</button>
//       </div>

//       {/* SEARCH */}
//       <div className={styles.searchRow}>
//         <input
//           type="text"
//           placeholder="Search categories..."
//           value={search}
//           onChange={(e) => {
//             setSearch(e.target.value);
//             setCurrentPage(1); // reset ke halaman pertama
//           }}
//         />
//       </div>

//       {/* TABLE */}
//       <div className={styles.tableWrapper}>
//         {filteredCategories.length === 0 ? (
//           <div className={styles.emptyState}>No categories found.</div>
//         ) : (
//           <table className={styles.table}>
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Name</th>
//                 <th>Slug</th>
//               </tr>
//             </thead>
//             <tbody>
//               {currentCategories.map((cat, idx) => (
//                 <tr key={cat.id || idx}>
//                   <td>{startIndex + idx + 1}</td>
//                   <td>{cat.name}</td>
//                   <td>{cat.slug}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         )}
//       </div>

//       {/* PAGINATION */}
//       {totalPages > 1 && (
//         <div className={styles.pagination}>
//           <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
//             Prev
//           </button>
//           {Array.from({ length: totalPages }, (_, i) => (
//             <button
//               key={i + 1}
//               onClick={() => goToPage(i + 1)}
//               className={currentPage === i + 1 ? styles.activePage : ''}
//             >
//               {i + 1}
//             </button>
//           ))}
//           <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
//             Next
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from 'react';
import styles from './category.module.scss';

// Fungsi untuk generate slug otomatis dari nama
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // hapus karakter non-alphanumeric
    .replace(/\s+/g, '-')         // ganti spasi menjadi dash
    .replace(/-+/g, '-');         // hapus dash ganda
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const categoriesPerPage = 8;

  // Edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');

  // Fetch categories
  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Handle input name change dan otomatis generate slug
  const handleNameChange = (value) => {
    setName(value);
    setSlug(generateSlug(value));
  };

  // Add category
  async function handleAdd() {
    if (!name.trim()) {
      alert("Name wajib diisi");
      return;
    }

    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug }),
    });
    const result = await res.json();
    if (result.error) return alert(result.error);

    fetchCategories();
    setName('');
    setSlug('');
  }

  // Delete category
  async function handleDelete(id) {
    if (!confirm("Yakin ingin menghapus kategori ini?")) return;

    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const result = await res.json();
    if (result.error) return alert(result.error);

    setCategories(categories.filter(cat => cat.id !== id));
  }

  // Open edit modal
  const openEdit = (cat) => {
    setEditCategory(cat);
    setEditName(cat.name);
    setEditSlug(cat.slug);
    setIsEditOpen(true);
  };

  // Handle edit name change otomatis update slug
  const handleEditNameChange = (value) => {
    setEditName(value);
    setEditSlug(generateSlug(value));
  };

  // Submit edit
  const handleEditSubmit = async () => {
    if (!editName.trim()) {
      alert("Name wajib diisi");
      return;
    }

    const res = await fetch(`/api/categories/${editCategory.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editName, slug: editSlug }),
    });

    const result = await res.json();
    if (result.error) return alert(result.error);

    setCategories(categories.map(cat =>
      cat.id === editCategory.id ? { ...cat, name: editName, slug: editSlug } : cat
    ));

    setIsEditOpen(false);
    setEditCategory(null);
  };

  // Filter & pagination
  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(search.toLowerCase()) ||
    cat.slug.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCategories.length / categoriesPerPage);
  const startIndex = (currentPage - 1) * categoriesPerPage;
  const currentCategories = filteredCategories.slice(startIndex, startIndex + categoriesPerPage);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className={styles.container}>
      <h1>Categories</h1>

      {/* FORM ADD CATEGORY */}
      <div className={styles.addRow}>
        <input
          type="text"
          placeholder="Category Name"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
        />
        <input
          type="text"
          placeholder="Slug otomatis"
          value={slug}
          disabled
        />
        <button onClick={handleAdd}>Add</button>
      </div>

      {/* SEARCH */}
      <div className={styles.searchRow}>
        <input
          type="text"
          placeholder="Search categories..."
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
                <tr key={cat.id || idx}>
                  <td>{startIndex + idx + 1}</td>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                  <td>
                    <button className={styles.editBtn} onClick={() => openEdit(cat)}>Edit</button>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(cat.id)}>Delete</button>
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
          <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>Prev</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => goToPage(i + 1)}
              className={currentPage === i + 1 ? styles.activePage : ''}
            >
              {i + 1}
            </button>
          ))}
          <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>Next</button>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Edit Category</h2>
            <input
              type="text"
              value={editName}
              onChange={(e) => handleEditNameChange(e.target.value)}
            />
            <input
              type="text"
              value={editSlug}
              disabled
            />
            <div className={styles.modalActions}>
              <button onClick={handleEditSubmit}>Save</button>
              <button onClick={() => setIsEditOpen(false)} className={styles.cancelBtn}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
