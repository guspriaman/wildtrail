// "use client";

// import { useState } from "react";
// import styles from "./createTag.module.scss";

// export default function CreateTagPage() {
//   const [name, setName] = useState("");
//   const [type, setType] = useState("topic"); // default mengikuti ENUM DB

//   const handleCreate = async (e) => {
//     e.preventDefault();

//     await fetch("/api/tags", {
//       method: "POST",
//       body: JSON.stringify({ name, type }),
//     });

//     alert("Tag berhasil ditambahkan!");
//     window.location.href = "/admin/tags";
//   };

//   return (
//     <div className={styles.container}>
//       <h1 className={styles.title}>Tambah Tag Baru</h1>

//       <form className={styles.form} onSubmit={handleCreate}>
//         <div className={styles.formGroup}>
//           <label>Nama Tag</label>
//           <input
//             type="text"
//             placeholder="Masukkan nama tag"
//             value={name}
//             onChange={(e) => setName(e.target.value)}
//             required
//           />
//         </div>

//         <div className={styles.formGroup}>
//           <label>Tipe Tag</label>
//           <select
//             value={type}
//             onChange={(e) => setType(e.target.value)}
//             required
//           >
//             <option value="topic">Topic</option>
//             <option value="location">Location</option>
//             <option value="season">Season</option>
//           </select>
//         </div>

//         <button type="submit" className={styles.button}>
//           Tambah Tag
//         </button>
//       </form>
//     </div>
//   );
// }


'use client';

import { useState } from "react";
import styles from "./createTag.module.scss";

export default function CreateTagPage() {
  const [name, setName] = useState("");
  const [type, setType] = useState("topic"); // default mengikuti ENUM DB

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type }),
      });

      if (!res.ok) throw new Error("Gagal menambahkan tag");

      alert("Tag berhasil ditambahkan!");
      window.location.href = "/admin/tags";
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menambahkan tag.");
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Tambah Tag Baru</h1>

      <form className={styles.form} onSubmit={handleCreate}>
        <div className={styles.formGroup}>
          <label>Nama Tag</label>
          <input
            type="text"
            placeholder="Masukkan nama tag"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label>Tipe Tag</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          >
            <option value="topic">Topic</option>
            <option value="location">Location</option>
            <option value="season">Season</option>
          </select>
        </div>

        <button type="submit" className={styles.button}>
          Tambah Tag
        </button>
      </form>
    </div>
  );
}
