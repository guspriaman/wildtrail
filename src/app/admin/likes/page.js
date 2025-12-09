"use client";

import { useEffect, useState } from "react";

export default function AdminLikes() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    async function loadSummary() {
      try {
        const res = await fetch("/api/likes/summary");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("❌ Error load likes summary:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSummary();
  }, []);

  if (loading) return <p className="text-black p-4">Memuat data likes summary...</p>;

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Admin: Summary Likes Post</h1>

      <div className="overflow-x-auto shadow-md rounded-lg border border-gray-300">
        <table className="w-full text-sm text-left text-gray-700 border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 border border-gray-300 font-semibold">No</th>
              <th className="px-4 py-3 border border-gray-300 font-semibold">ID</th>
              <th className="px-4 py-3 border border-gray-300 font-semibold">Judul</th>
              <th className="px-4 py-3 border border-gray-300 text-center font-semibold">Total Likes</th>
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-6">Tidak ada data.</td>
              </tr>
            ) : (
              paginatedData.map((post, index) => (
                <tr key={post.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 border border-gray-300 font-medium">
                    {(currentPage - 1) * rowsPerPage + index + 1}
                  </td>
                  <td className="px-4 py-3 border border-gray-300">{post.id}</td>
                  <td className="px-4 py-3 border border-gray-300">{post.title}</td>
                  <td className="px-4 py-3 border border-gray-300 text-center font-semibold text-blue-600">
                    {post.total_likes}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-5">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className={`px-4 py-2 rounded-md border ${
            currentPage === 1
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          Prev
        </button>

        <p className="text-gray-700">
          Halaman <span className="font-semibold">{currentPage}</span> dari{" "}
          <span className="font-semibold">{totalPages}</span>
        </p>

        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
          className={`px-4 py-2 rounded-md border ${
            currentPage === totalPages
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
