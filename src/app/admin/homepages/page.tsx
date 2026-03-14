/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./HomepagesPage.module.scss";
import type { HomepageRecord } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

function normalizeStatus(item: HomepageRecord): "draft" | "published" | "scheduled" {
  const status = item.status?.toLowerCase();
  if (status === "published" || status === "scheduled") {
    return status;
  }
  return "draft";
}

function formatDate(date: string | null | undefined): string {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export default function HomepagesPage() {
  const [homepages, setHomepages] = useState<HomepageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const perPage = 10;

  useEffect(() => {
    let active = true;

    async function loadHomepages() {
      try {
        const res = await fetch("/api/homepages");
        const data: HomepageRecord[] = await res.json();
        if (!active) return;
        setHomepages(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error load homepages:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadHomepages();

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id: number) {
    const yes = confirm("Yakin ingin menghapus homepage ini?");
    if (!yes) return;

    try {
      const res = await fetch(`/api/homepages/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        alert(err.error || "Gagal menghapus");
        return;
      }

      setHomepages((prev) => prev.filter((homepage) => homepage.id !== id));
      alert("Homepage berhasil dihapus");
    } catch {
      alert("Terjadi kesalahan koneksi");
    }
  }

  const totalPages = Math.ceil(homepages.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const currentData = homepages.slice(startIndex, startIndex + perPage);

  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  if (loading) {
    return <p className={styles.loading}>Loading...</p>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <h1>Homepages</h1>
        <Link href="/admin/homepages/create">
          <button className={styles.createBtn}>+ Create Homepage</button>
        </Link>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>No</th>
              <th>Featured</th>
              <th>Title</th>
              <th>Title Link</th>
              <th>Status</th>
              <th>Publish At</th>
              <th>Date</th>
              <th style={{ width: "160px" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentData.length > 0 ? (
              currentData.map((item, index) => {
                const status = normalizeStatus(item);

                return (
                  <tr key={item.id}>
                    <td>{startIndex + index + 1}</td>

                    <td>
                      {item.featured_image ? (
                        <img
                          src={item.featured_image}
                          alt={item.title}
                          className={styles.thumb}
                        />
                      ) : (
                        <span className={styles.noImage}>No Image</span>
                      )}
                    </td>

                    <td>{item.title}</td>
                    <td>{item.title_link}</td>

                    <td>
                      <span className={`${styles.status} ${styles[status]}`}>
                        {status}
                      </span>
                    </td>

                    <td>{status === "scheduled" ? formatDate(item.publish_at) : "-"}</td>

                    <td>
                      {item.updated_at && item.updated_at !== item.created_at
                        ? formatDate(item.updated_at)
                        : formatDate(item.created_at)}
                    </td>

                    <td className={styles.actionCol}>
                      <Link href="/" target="_blank">
                        <button className={styles.viewBtn}>View</button>
                      </Link>

                      <Link href={`/admin/homepages/edit/${item.id}`}>
                        <button className={styles.editBtn}>Edit</button>
                      </Link>

                      <button
                        className={styles.deleteBtn}
                        onClick={() => void handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className={styles.emptyState}>
                  Tidak ada homepage.
                </td>
              </tr>
            )}
          </tbody>
        </table>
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
              key={index + 1}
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
    </div>
  );
}
