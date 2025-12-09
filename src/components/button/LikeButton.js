// "use client";

// import { useEffect, useState } from "react";
// import { FaThumbsUp } from "react-icons/fa";
// import toast, { Toaster } from "react-hot-toast"; // import toast

// export default function LikeButton({ postId }) {
//   const [likes, setLikes] = useState(0);
//   const [liked, setLiked] = useState(false);

//   // Load jumlah like
//   const loadLikes = async () => {
//     try {
//       const res = await fetch(`/api/likes/${postId}`);
//       const data = await res.json();
//       setLikes(data.total);
//     } catch (err) {
//       console.error("❌ Load likes error:", err);
//       toast.error("Gagal memuat jumlah like!");
//     }
//   };

//   // Submit like
//   const handleLike = async () => {
//     try {
//       const res = await fetch("/api/likes", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ post_id: postId }),
//       });

//       const data = await res.json();

//       if (res.ok) {
//         setLiked(true);
//         loadLikes();
//         toast.success("Like berhasil ditambahkan!");
//       } else {
//         toast.error(data.error || "Gagal menambahkan like!");
//       }
//     } catch (err) {
//       console.error("❌ Like error:", err);
//       toast.error("Gagal menambahkan like!");
//     }
//   };

//   useEffect(() => {
//     loadLikes();
//   }, [postId]);

//   return (
//     <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "20px 0" }}>
//       {/* Toast container */}
//       <Toaster position="top-right" reverseOrder={false} />

//       <button
//         onClick={handleLike}
//         disabled={liked}
//         style={{
//           display: "flex",
//           alignItems: "center",
//           gap: "6px",
//           padding: "8px 12px",
//           background: "transparent",
//           color: "#000",
//           border: "none",
//           cursor: liked ? "not-allowed" : "pointer",
//           fontWeight: "bold",
//           fontSize: "16px",
//         }}
//       >
//         <FaThumbsUp style={{ color: "gold", fontSize: "20px" }} />
//         {liked ? "Liked" : "Like"}
//       </button>
//       <span style={{ fontWeight: "bold" }}>{likes} Likes</span>
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import { FaThumbsUp } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";

export default function LikeButton({ postId, postTitle }) {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  // Load jumlah like dari summary
  const loadLikes = async () => {
    try {
      const res = await fetch(`/api/likes/${postId}`);
      const data = await res.json();
      setLikes(data.total || 0);
    } catch (err) {
      console.error("❌ Load likes error:", err);
      toast.error("Gagal memuat jumlah like!");
    }
  };

  // Submit like
  const handleLike = async () => {
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: postId, post_title: postTitle }),
      });

      const data = await res.json();

      if (res.ok) {
        setLiked(true);
        loadLikes();
        toast.success("Like berhasil ditambahkan!");
      } else {
        toast.error(data.error || "Gagal menambahkan like!");
      }
    } catch (err) {
      console.error("❌ Like error:", err);
      toast.error("Gagal menambahkan like!");
    }
  };

  useEffect(() => {
    loadLikes();
  }, [postId]);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "20px 0" }}>
      {/* Toast container */}
      <Toaster position="top-right" reverseOrder={false} />

      <button
        onClick={handleLike}
        disabled={liked}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "8px 12px",
          background: "transparent",
          color: "#000",
          border: "none",
          cursor: liked ? "not-allowed" : "pointer",
          fontWeight: "bold",
          fontSize: "16px",
        }}
      >
        <FaThumbsUp style={{ color: "gold", fontSize: "20px" }} />
        {liked ? "Liked" : "Like"}
      </button>
      <span style={{ fontWeight: "bold" }}>{likes} Likes</span>
    </div>
  );
}
