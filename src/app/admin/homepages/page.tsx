/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import { FiEdit2, FiEye, FiTrash2 } from "react-icons/fi";
import styles from "./HomepagesPage.module.scss";
import type { HomepageRecord } from "@/src/types/content";
import type { ApiErrorResponse } from "@/src/types/api";

function normalizeStatus(
  item: HomepageRecord
): "draft" | "published" | "scheduled" {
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
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "draft" | "published" | "scheduled">("all");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<HomepageRecord | null>(null);

  const perPage = 10;

  function showSuccess(message: string) {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 1800);
  }

  function showError(message: string) {
    setErrorMessage(message);
  }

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
    try {
      const res = await fetch(`/api/homepages/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        showError(err.error || "Gagal menghapus");
        return;
      }

      setHomepages((prev) => prev.filter((homepage) => homepage.id !== id));
      setDeleteTarget(null);
      showSuccess("Homepage berhasil dihapus.");
    } catch {
      showError("Terjadi kesalahan koneksi");
    }
  }

  const filteredHomepages = useMemo(() => {
    return homepages.filter((item) => {
      const status = normalizeStatus(item);
      const matchesFilter = filter === "all" ? true : status === filter;
      const haystack = `${item.title} ${item.title_link} ${item.status}`.toLowerCase();
      return matchesFilter && haystack.includes(query.trim().toLowerCase());
    });
  }, [filter, homepages, query]);

  const stats = useMemo(
    () => [
      { label: "Total Homepages", value: homepages.length },
      {
        label: "Published",
        value: homepages.filter((item) => normalizeStatus(item) === "published").length,
      },
      {
        label: "Drafts",
        value: homepages.filter((item) => normalizeStatus(item) === "draft").length,
      },
      {
        label: "Visible Results",
        value: filteredHomepages.length,
      },
    ],
    [filteredHomepages.length, homepages]
  );

  const totalPages = Math.max(1, Math.ceil(filteredHomepages.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const currentData = filteredHomepages.slice(startIndex, startIndex + perPage);

  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  if (loading) {
    return <div className={styles.emptyState}>Loading homepages...</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Homepage Manager</span>
          <h1>Homepages</h1>
          <p>Atur hero, featured visual, dan halaman depan aktif situs.</p>
        </div>
        <Link href="/admin/homepages/create" className={styles.createBtn}>
          Create Homepage
        </Link>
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
          type="text"
          placeholder="Cari title, title link, atau status"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCurrentPage(1);
          }}
        />

        <div className={styles.filterTabs}>
          {(["all", "published", "draft", "scheduled"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? styles.filterActive : ""}
              onClick={() => {
                setFilter(item);
                setCurrentPage(1);
              }}
            >
              {item}
            </button>
          ))}
        </div>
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
              <th>Actions</th>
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
                    <td>
                      <div className={styles.primaryCell}>
                        <strong>{item.title}</strong>
                        <span>{item.title_link}</span>
                      </div>
                    </td>
                    <td className={styles.linkCell}>{item.title_link}</td>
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
                      <Link
                        href="/"
                        target="_blank"
                        className={styles.viewBtn}
                        aria-label={`View ${item.title}`}
                        title="View"
                      >
                        <FiEye />
                      </Link>
                      <Link
                        href={`/admin/homepages/edit/${item.id}`}
                        className={styles.editBtn}
                        aria-label={`Edit ${item.title}`}
                        title="Edit"
                      >
                        <FiEdit2 />
                      </Link>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.title}`}
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className={styles.emptyState}>
                  Tidak ada homepage yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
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
      )}

      {deleteTarget ? (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>Delete Homepage</span>
                <h2>Hapus &quot;{deleteTarget.title}&quot;?</h2>
              </div>
            </div>
            <p className={styles.modalCopy}>
              Homepage ini akan dihapus dari manager homepage dan tidak bisa dipulihkan
              otomatis setelah tindakan dilakukan.
            </p>
            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleDelete(deleteTarget.id)}>
                Delete Homepage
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
