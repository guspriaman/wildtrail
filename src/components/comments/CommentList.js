// "use client";

// import { useEffect, useState } from "react";
// import styles from "./Comments.module.scss";

// export default function CommentList({ postId }) {
//   const [comments, setComments] = useState([]);

//   const loadComments = async () => {
//     const res = await fetch(`/api/comments/${postId}`);
//     const data = await res.json();
//     setComments(data);
//   };

//   useEffect(() => {
//     loadComments();
//   }, [postId]);

//   return (
//     <div className={styles.commentList}>
//       <h3>{comments.length} Komentar</h3>

//       {comments.length === 0 && (
//         <p className={styles.noComment}>Belum ada komentar.</p>
//       )}

//       {comments.map((c) => (
//         <div key={c.id} className={styles.commentItem}>
//           <p className={styles.commentName}><strong>{c.user_name}</strong></p>
//           <p className={styles.commentText}>{c.comment}</p>
//           <span className={styles.commentDate}>
//             {new Date(c.created_at).toLocaleString()}
//           </span>
//         </div>
//       ))}
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import styles from "./Comments.module.scss";

// Fungsi untuk membuat warna background random berdasarkan nama
const getColorFromString = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const color = `hsl(${hash % 360}, 70%, 60%)`; // warna soft
  return color;
};

export default function CommentList({ postId }) {
  const [comments, setComments] = useState([]);

  const loadComments = async () => {
    const res = await fetch(`/api/comments/${postId}`);
    const data = await res.json();
    setComments(data);
  };

  useEffect(() => {
    loadComments();
  }, [postId]);

  return (
    <div className={styles.commentList}>
      <h3>{comments.length} Komentar</h3>

      {comments.length === 0 && (
        <p className={styles.noComment}>Belum ada komentar.</p>
      )}

      {comments.map((c) => {
        const avatarLetter = c.user_name.charAt(0).toUpperCase();
        const avatarColor = getColorFromString(c.user_name);

        return (
          <div key={c.id} className={styles.commentItem}>
            
            {/* Avatar */}
            <div
              className={styles.avatar}
              style={{ backgroundColor: avatarColor }}
            >
              {avatarLetter}
            </div>

            <div className={styles.commentContent}>
              <p className={styles.commentName}>
                <strong>{c.user_name}</strong>
              </p>

              <p className={styles.commentText}>{c.comment}</p>

              <span className={styles.commentDate}>
                {new Date(c.created_at).toLocaleString()}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
