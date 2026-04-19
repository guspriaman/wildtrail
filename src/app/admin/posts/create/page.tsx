/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Button from "@/src/components/ui/Button";
import Toast from "@/src/components/Toast/Toast";
import GalleryPicker from "@/src/app/admin/_components/GalleryPicker";
import type {
  Category,
  MediaLibraryItem,
  PostStatus,
  PostVisibility,
  Tag,
} from "@/src/types/content";
import type {
  ApiErrorResponse,
  TagsListResponse,
  CreateTagBody,
} from "@/src/types/api";
import type { AuthUser } from "@/src/types/user";
import styles from "./CreatePage.module.scss";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

const AUTOSAVE_KEY = "wildtrail-post-create-draft";
const REVISION_KEY = "wildtrail-post-create-revisions";
const TEMPLATE_OPTIONS = ["standard", "feature", "travel-guide", "spotlight"] as const;
const CONTENT_BLOCKS = [
  {
    label: "Quote",
    snippet: '<blockquote><p>Tambahkan kutipan penting di sini.</p></blockquote>',
  },
  {
    label: "Info Box",
    snippet: '<div class="info-box"><p>Tambahkan informasi penting di sini.</p></div>',
  },
  {
    label: "CTA",
    snippet:
      '<div class="cta-box"><h3>Call to Action</h3><p>Tambahkan ajakan di sini.</p></div>',
  },
  {
    label: "Gallery",
    snippet: '<p><strong>[Gallery placeholder]</strong></p>',
  },
] as const;

type CreatePostResponse = {
  id: number;
};

type GalleryUploadResponse = {
  success: boolean;
  data?: MediaLibraryItem;
  error?: string;
};

type PostEditorTemplate = (typeof TEMPLATE_OPTIONS)[number];

type EditorState = {
  title: string;
  slug: string;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  categoryId: string;
  content: string;
  postStatus: PostStatus;
  visibility: PostVisibility;
  allowComments: boolean;
  isFeatured: boolean;
  template: PostEditorTemplate;
  publishAt: string;
  selectedTagIds: number[];
  imagePreview: string;
  galleryImage: MediaLibraryItem | null;
};

type RevisionEntry = {
  timestamp: string;
  label: string;
};

function generateSlug(text = ""): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeSeoTitle(value: string, fallback: string): string {
  return value.trim() || fallback.trim();
}

function createSnapshot(state: EditorState): string {
  return JSON.stringify(state);
}

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function CreatePostPage() {
  const router = useRouter();
  const initialSnapshotRef = useRef("");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [tagView, setTagView] = useState<"selected" | "browse" | "new">("selected");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [postStatus, setPostStatus] = useState<PostStatus>("draft");
  const [visibility, setVisibility] = useState<PostVisibility>("public");
  const [allowComments, setAllowComments] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [template, setTemplate] = useState<PostEditorTemplate>("standard");
  const [publishAt, setPublishAt] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [tagSearch, setTagSearch] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [newTagType, setNewTagType] = useState<"topic" | "location" | "season">("topic");
  const [creatingTag, setCreatingTag] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryImage, setGalleryImage] = useState<MediaLibraryItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [contentGalleryOpen, setContentGalleryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [author, setAuthor] = useState<AuthUser | null>(null);
  const [autosaveStatus, setAutosaveStatus] = useState("Belum ada autosave");
  const [revisions, setRevisions] = useState<RevisionEntry[]>([]);

  const editorConfig = useMemo(
    () => ({
      buttons: [
        "paragraph",
        "fontsize",
        "brush",
        "|",
        "bold",
        "italic",
        "|",
        "ul",
        "ol",
        "|",
        "link",
        "image",
        "blockquote",
        "|",
        "undo",
        "redo",
      ],
      toolbarAdaptive: false,
      showCharsCounter: false,
      showWordsCounter: true,
      showXPathInStatusbar: false,
      askBeforePasteHTML: false,
      askBeforePasteFromWord: false,
      height: 680,
    }),
    []
  );

  useEffect(() => {
    let active = true;

    async function loadMeta() {
      try {
        const [categoriesRes, tagsRes, authRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/tags?limit=100"),
          fetch("/api/auth/me"),
        ]);

        const categoriesData: unknown = await categoriesRes.json();
        const tagsData: TagsListResponse | { data?: Tag[] } = await tagsRes.json();
        const authData: { user?: AuthUser | null } = await authRes.json();

        if (!active) return;

        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        setTags(Array.isArray(tagsData.data) ? tagsData.data : []);
        setAuthor(authData.user ?? null);

        const stored = safeReadStorage<Partial<EditorState> | null>(AUTOSAVE_KEY, null);
        const storedRevisions = safeReadStorage<RevisionEntry[]>(REVISION_KEY, []);
        setRevisions(storedRevisions);

        if (stored) {
          setTitle(stored.title ?? "");
          setSlug(stored.slug ?? "");
          setExcerpt(stored.excerpt ?? "");
          setSeoTitle(stored.seoTitle ?? "");
          setMetaDescription(stored.metaDescription ?? "");
          setCategoryId(stored.categoryId ?? "");
          setContent(stored.content ?? "");
          setPostStatus(stored.postStatus ?? "draft");
          setVisibility(stored.visibility ?? "public");
          setAllowComments(stored.allowComments ?? true);
          setIsFeatured(stored.isFeatured ?? false);
          setTemplate(stored.template ?? "standard");
          setPublishAt(stored.publishAt ?? "");
          setSelectedTagIds(stored.selectedTagIds ?? []);
          setImagePreview(stored.imagePreview ?? "");
          setGalleryImage(stored.galleryImage ?? null);
          setAutosaveStatus("Autosave draft dipulihkan");
        }

        initialSnapshotRef.current = createSnapshot({
          title: stored?.title ?? "",
          slug: stored?.slug ?? "",
          excerpt: stored?.excerpt ?? "",
          seoTitle: stored?.seoTitle ?? "",
          metaDescription: stored?.metaDescription ?? "",
          categoryId: stored?.categoryId ?? "",
          content: stored?.content ?? "",
          postStatus: stored?.postStatus ?? "draft",
          visibility: stored?.visibility ?? "public",
          allowComments: stored?.allowComments ?? true,
          isFeatured: stored?.isFeatured ?? false,
          template: stored?.template ?? "standard",
          publishAt: stored?.publishAt ?? "",
          selectedTagIds: stored?.selectedTagIds ?? [],
          imagePreview: stored?.imagePreview ?? "",
          galleryImage: stored?.galleryImage ?? null,
        });
      } catch {
        if (!active) return;
        setCategories([]);
        setTags([]);
      }
    }

    void loadMeta();

    return () => {
      active = false;
    };
  }, []);

  const editorState = useMemo<EditorState>(
    () => ({
      title,
      slug,
      excerpt,
      seoTitle,
      metaDescription,
      categoryId,
      content,
      postStatus,
      visibility,
      allowComments,
      isFeatured,
      template,
      publishAt,
      selectedTagIds,
      imagePreview,
      galleryImage,
    }),
    [
      title,
      slug,
      excerpt,
      seoTitle,
      metaDescription,
      categoryId,
      content,
      postStatus,
      visibility,
      allowComments,
      isFeatured,
      template,
      publishAt,
      selectedTagIds,
      imagePreview,
      galleryImage,
    ]
  );

  const hasUnsavedChanges = useMemo(
    () => createSnapshot(editorState) !== initialSnapshotRef.current,
    [editorState]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(editorState));
      const nextRevision: RevisionEntry = {
        timestamp: new Date().toISOString(),
        label: title || "Untitled draft",
      };
      const storedRevisions = safeReadStorage<RevisionEntry[]>(REVISION_KEY, []);
      const merged = [nextRevision, ...storedRevisions].slice(0, 5);
      window.localStorage.setItem(REVISION_KEY, JSON.stringify(merged));
      setRevisions(merged);
      setAutosaveStatus(`Autosaved ${new Date().toLocaleTimeString()}`);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [editorState, title]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedChanges) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const filteredTags = useMemo(
    () =>
      tags.filter((tag) =>
        tag.name.toLowerCase().includes(tagSearch.toLowerCase())
      ),
    [tagSearch, tags]
  );

  const selectedTagNames = useMemo(
    () =>
      tags
        .filter((tag) => selectedTagIds.includes(tag.id))
        .map((tag) => tag.name),
    [selectedTagIds, tags]
  );

  const checklist = useMemo(
    () => [
      { label: "Judul terisi", done: Boolean(title.trim()) },
      { label: "Slug tersedia", done: Boolean(slug.trim()) },
      { label: "Excerpt terisi", done: Boolean(excerpt.trim()) },
      { label: "Kategori dipilih", done: Boolean(categoryId) },
      { label: "Featured image dipilih", done: Boolean(imagePreview) },
      { label: "Minimal 1 tag", done: selectedTagIds.length > 0 },
      { label: "Konten cukup panjang", done: content.replace(/<[^>]+>/g, "").trim().length > 120 },
      { label: "SEO title siap", done: Boolean(normalizeSeoTitle(seoTitle, title)) },
      { label: "Meta description siap", done: Boolean(metaDescription.trim()) },
    ],
    [title, slug, excerpt, categoryId, imagePreview, selectedTagIds.length, content, seoTitle, metaDescription]
  );

  function handleImageChange(event: { target: { files: FileList | null } }) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    setGalleryImage(null);
  }

  async function uploadToGalleryIfNeeded(file: File | null): Promise<MediaLibraryItem | null> {
    if (!file) return null;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/gallery/upload", {
        method: "POST",
        body: formData,
      });

      const data: GalleryUploadResponse = await res.json();

      if (!data.success || !data.data) {
        setToast({
          type: "error",
          message: `Upload gallery gagal: ${data.error || "unknown"}`,
        });
        return null;
      }

      setGalleryImage(data.data);
      return data.data;
    } catch {
      setToast({ type: "error", message: "Upload gallery gagal" });
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleCreateTag() {
    if (!newTagName.trim()) return;
    setCreatingTag(true);

    try {
      const payload: CreateTagBody = {
        name: newTagName.trim(),
        type: newTagType,
      };

      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        setToast({ type: "error", message: "Gagal membuat tag" });
        return;
      }

      const created = (await res.json()) as Tag;
      setTags((prev) => [created, ...prev]);
      setSelectedTagIds((prev) => [...prev, created.id]);
      setNewTagName("");
    } finally {
      setCreatingTag(false);
    }
  }

  function removeFeaturedImage() {
    setSelectedFile(null);
    setGalleryImage(null);
    setImagePreview("");
  }

  function insertBlock(snippet: string) {
    setContent((prev) => `${prev}\n${snippet}`);
  }

  function openPreview() {
    const draftKey = `wildtrail-post-preview-${Date.now()}`;
    window.localStorage.setItem(
      draftKey,
      JSON.stringify({
        title,
        slug,
        excerpt,
        content,
        featured_image: imagePreview || null,
        category_name:
          categories.find((category) => String(category.id) === categoryId)?.name || "",
        tags: selectedTagNames,
        seo_title: normalizeSeoTitle(seoTitle, title),
        meta_description: metaDescription,
        visibility,
        template,
        status: postStatus,
      })
    );
    window.open(`/admin/posts/preview?draftKey=${draftKey}`, "_blank");
  }

  async function handleSubmit(targetStatus: PostStatus) {
    if (!title || !slug || !content) {
      setToast({ type: "error", message: "Judul, slug, dan content wajib diisi." });
      return;
    }

    if (targetStatus === "scheduled" && !publishAt) {
      setToast({ type: "error", message: "Tanggal publish wajib diisi untuk schedule." });
      return;
    }

    setSubmitting(true);
    let finalImageUrl = galleryImage?.url ?? null;

    if (selectedFile && !galleryImage) {
      const uploaded = await uploadToGalleryIfNeeded(selectedFile);
      if (!uploaded) {
        setSubmitting(false);
        return;
      }
      finalImageUrl = uploaded.url;
    }

    const payload = {
      title,
      slug,
      excerpt,
      seo_title: normalizeSeoTitle(seoTitle, title),
      meta_description: metaDescription,
      category_id: categoryId ? Number(categoryId) : null,
      content,
      featured_image: finalImageUrl,
      status: targetStatus,
      visibility,
      allow_comments: allowComments,
      is_featured: isFeatured,
      template,
      author_name: author?.name ?? null,
      last_edited_by: author?.name ?? null,
      publish_at: targetStatus === "scheduled" ? publishAt : null,
      tagIds: selectedTagIds,
    };

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err: ApiErrorResponse = await res.json();
        setToast({ type: "error", message: err.error || "Gagal membuat post" });
        return;
      }

      window.localStorage.removeItem(AUTOSAVE_KEY);
      window.localStorage.removeItem(REVISION_KEY);
      setToast({ type: "success", message: "Post berhasil dibuat." });
      window.setTimeout(() => router.push("/admin/posts"), 700);
    } catch {
      setToast({ type: "error", message: "Terjadi kesalahan" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.formContainer}>
      <div className={styles.pageHeader}>
        <div className={styles.pageHeaderContent}>
          <div>
          <h1>Create New Post</h1>
          <p className={styles.pageIntro}>
            Editor utama di kiri, panel publishing dan pengaturan editorial di kanan.
          </p>
          </div>
          <div className={styles.pageQuickActions}>
            <Button type="button" variant="outline" size="sm" onClick={openPreview}>
              Preview
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => handleSubmit("draft")} disabled={submitting || uploading}>
              Save Draft
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => handleSubmit("published")} disabled={submitting || uploading}>
              {submitting ? "Publishing..." : "Publish"}
            </Button>
          </div>
        </div>
      </div>

      <form className={styles.editorLayout}>
        <section className={styles.editorColumn}>
          <div className={styles.editorCard}>
            <div className={styles.field}>
              <label>Post Title</label>
              <input
                type="text"
                placeholder="Masukkan judul artikel"
                value={title}
                onChange={(event) => {
                  const value = event.target.value;
                  setTitle(value);
                  setSlug(generateSlug(value));
                  if (!excerpt) {
                    setSeoTitle(value);
                  }
                }}
                required
              />
            </div>

            <div className={styles.field}>
              <label>Permalink</label>
              <div className={styles.slugWrapper}>
                <span className={styles.slugPrefix}>/posts/</span>
                <input type="text" value={slug} readOnly className={styles.slugInput} />
              </div>
              <small className={styles.helperText}>
                Slug otomatis dibuat dari judul.
              </small>
            </div>
          </div>

          <div className={styles.editorCard}>
            <div className={styles.contentToolbar}>
              <div>
                <h2>Content</h2>
                <p className={styles.helperText}>
                  Gunakan editor utama ini untuk isi artikel.
                </p>
              </div>

              <div className={styles.toolbarActions}>
                <Button type="button" variant="outline" size="sm" onClick={() => setContentGalleryOpen(true)}>
                  Insert Image
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={openPreview}>
                  Preview
                </Button>
              </div>
            </div>

            <div className={styles.blockTools}>
              {CONTENT_BLOCKS.map((block) => (
                <button
                  key={block.label}
                  type="button"
                  className={styles.blockButton}
                  onClick={() => insertBlock(block.snippet)}
                >
                  {block.label}
                </button>
              ))}
            </div>

            <div className={styles.editorWrapper}>
              <JoditEditor value={content} onChange={setContent} config={editorConfig} />
            </div>
          </div>
        </section>

        <aside className={styles.sidebarColumn}>
          <section className={`${styles.sidebarCard} ${styles.priorityCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Publish</h3>
            </div>

            <div className={styles.publishSummary}>
              <span className={styles.summaryLabel}>Current Status</span>
              <div className={styles.summaryPills}>
                <span className={styles.statusPill}>{postStatus}</span>
                <span className={styles.statusPill}>{visibility}</span>
              </div>
            </div>

            <div className={styles.publishBox}>
              <label>Status</label>
              <select
                value={postStatus}
                onChange={(event) => setPostStatus(event.target.value as PostStatus)}
              >
                <option value="draft">Draft</option>
                <option value="published">Publish Now</option>
                <option value="scheduled">Schedule</option>
              </select>

              {postStatus === "scheduled" && (
                <input
                  type="datetime-local"
                  value={publishAt}
                  onChange={(event) => setPublishAt(event.target.value)}
                />
              )}

              <label>Visibility</label>
              <select
                value={visibility}
                onChange={(event) => setVisibility(event.target.value as PostVisibility)}
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div className={styles.publishMeta}>
              <div><span>Publish time</span><strong>{publishAt || "Immediately"}</strong></div>
              <div><span>Comments</span><strong>{allowComments ? "Enabled" : "Disabled"}</strong></div>
            </div>

            <div className={styles.formActions}>
              <Button type="button" variant="secondary" disabled={submitting || uploading} onClick={() => handleSubmit("draft")}>
                Save Draft
              </Button>
              <Button type="button" variant="primary" disabled={submitting || uploading} onClick={() => handleSubmit("published")}>
                {submitting ? "Publishing..." : "Publish"}
              </Button>
              {postStatus === "scheduled" && (
                <Button type="button" variant="outline" disabled={submitting || uploading} onClick={() => handleSubmit("scheduled")}>
                  Schedule Post
                </Button>
              )}
            </div>

            <div className={styles.infoList}>
              <div><span>Autosave</span><strong>{autosaveStatus}</strong></div>
              <div><span>Author</span><strong>{author?.name || "Unknown"}</strong></div>
              <div><span>Template</span><strong>{template}</strong></div>
            </div>
          </section>

          <section className={`${styles.sidebarCard} ${styles.compactCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Summary & SEO</h3>
            </div>
            <div className={styles.formSection}>
              <label>Excerpt</label>
              <textarea
                className={styles.textarea}
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                placeholder="Ringkasan singkat artikel untuk card, listing, dan SEO."
              />
            </div>
            <div className={styles.cardDivider} />
            <div className={styles.formSection}>
              <label>SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(event) => setSeoTitle(event.target.value)}
                placeholder="Judul SEO"
              />
            </div>
            <div className={styles.formSection}>
              <label>Meta Description</label>
              <textarea
                className={styles.textarea}
                value={metaDescription}
                onChange={(event) => setMetaDescription(event.target.value)}
                placeholder="Deskripsi singkat untuk mesin pencari"
              />
            </div>
          </section>

          <section className={`${styles.sidebarCard} ${styles.compactCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Post Setup</h3>
            </div>
            <div className={styles.formSection}>
              <label className={styles.label}>Post Category</label>
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formSection}>
              <label>Template</label>
              <select
                value={template}
                onChange={(event) => setTemplate(event.target.value as PostEditorTemplate)}
              >
                {TEMPLATE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.toggleRow}>
              <label>Allow Comments</label>
              <input
                type="checkbox"
                checked={allowComments}
                onChange={(event) => setAllowComments(event.target.checked)}
              />
            </div>
            <div className={styles.toggleRow}>
              <label>Featured / Pinned</label>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(event) => setIsFeatured(event.target.checked)}
              />
            </div>
          </section>

          <section className={`${styles.sidebarCard} ${styles.tagsCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Tags</h3>
              <span className={styles.tagCount}>{selectedTagIds.length} selected</span>
            </div>

            <div className={styles.tagTabs}>
              <button
                type="button"
                className={`${styles.tabButton} ${tagView === "selected" ? styles.activeTab : ""}`}
                onClick={() => setTagView("selected")}
              >
                Selected
              </button>
              <button
                type="button"
                className={`${styles.tabButton} ${tagView === "browse" ? styles.activeTab : ""}`}
                onClick={() => setTagView("browse")}
              >
                Browse
              </button>
              <button
                type="button"
                className={`${styles.tabButton} ${tagView === "new" ? styles.activeTab : ""}`}
                onClick={() => setTagView("new")}
              >
                Add New
              </button>
            </div>

            {tagView === "selected" && (
              <div className={styles.tagPanel}>
                {selectedTagNames.length > 0 ? (
                  <div className={styles.selectedTags}>
                    {tags
                      .filter((tag) => selectedTagIds.includes(tag.id))
                      .map((tag) => (
                        <button
                          key={tag.id}
                          type="button"
                          className={styles.selectedTagChip}
                          onClick={() =>
                            setSelectedTagIds((prev) => prev.filter((tagId) => tagId !== tag.id))
                          }
                        >
                          {tag.name}
                        </button>
                      ))}
                  </div>
                ) : (
                  <p className={styles.emptyTag}>Belum ada tag yang dipilih.</p>
                )}
              </div>
            )}

            {tagView === "browse" && (
              <div className={styles.tagPanel}>
                <input
                  type="text"
                  className={styles.searchInput}
                  value={tagSearch}
                  onChange={(event) => setTagSearch(event.target.value)}
                  placeholder="Search tags..."
                />

                <div className={styles.tagBox}>
                  <div className={styles.tagMeta}>
                    <span>{filteredTags.length} results</span>
                    <span>Scroll untuk melihat semuanya</span>
                  </div>
                  {filteredTags.length ? (
                    <div className={styles.tagListScroll}>
                      <div className={styles.tagList}>
                        {filteredTags.map((tag: Tag) => {
                          const isActive = selectedTagIds.includes(tag.id);

                          return (
                            <button
                              key={tag.id}
                              type="button"
                              className={`${styles.tagChip} ${isActive ? styles.active : ""}`}
                              onClick={() =>
                                setSelectedTagIds((prev) =>
                                  isActive
                                    ? prev.filter((tagId) => tagId !== tag.id)
                                    : [...prev, tag.id]
                                )
                              }
                            >
                              {tag.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className={styles.emptyTag}>Belum ada tag tersedia.</p>
                  )}
                </div>
              </div>
            )}

            {tagView === "new" && (
              <div className={`${styles.quickCreateTag} ${styles.tagPanel}`}>
                <input
                  type="text"
                  value={newTagName}
                  onChange={(event) => setNewTagName(event.target.value)}
                  placeholder="Add new tag"
                />
                <div className={styles.quickCreateRow}>
                  <select
                    value={newTagType}
                    onChange={(event) =>
                      setNewTagType(event.target.value as "topic" | "location" | "season")
                    }
                  >
                    <option value="topic">Topic</option>
                    <option value="location">Location</option>
                    <option value="season">Season</option>
                  </select>
                  <Button type="button" variant="outline" size="sm" onClick={handleCreateTag} disabled={creatingTag}>
                    {creatingTag ? "Adding..." : "Add Tag"}
                  </Button>
                </div>
              </div>
            )}
          </section>

          <section className={`${styles.sidebarCard} ${styles.compactCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Featured Image</h3>
            </div>

            <div className={styles.imageField}>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className={styles.fileInput}
              />
              <div className={styles.imageActionRow}>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setGalleryModalOpen(true)}
                  className={styles.galleryButton}
                >
                  Choose from Gallery
                </Button>
                {imagePreview && (
                  <Button type="button" variant="secondary" size="sm" onClick={removeFeaturedImage}>
                    Remove Image
                  </Button>
                )}
              </div>
            </div>

            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className={styles.previewImage} />
            ) : (
              <div className={styles.imagePlaceholder}>Belum ada featured image dipilih.</div>
            )}
            <div className={styles.imageMeta}>
              <div><span>Source</span><strong>{galleryImage ? "Gallery" : selectedFile ? "Upload" : "None"}</strong></div>
              <div><span>State</span><strong>{imagePreview ? "Ready" : "Waiting"}</strong></div>
            </div>
            {uploading && <p className={styles.helperText}>Uploading image to gallery...</p>}
          </section>

          <section className={`${styles.sidebarCard} ${styles.compactCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Editorial Checklist</h3>
            </div>
            <div className={styles.checklist}>
              {checklist.map((item: { label: string; done: boolean }) => (
                <div key={item.label} className={styles.checkItem}>
                  <span className={item.done ? styles.checkDone : styles.checkPending} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={`${styles.sidebarCard} ${styles.compactCard}`}>
            <div className={styles.sidebarSectionHeader}>
              <h3>Recent Autosaves</h3>
            </div>
            <div className={`${styles.revisionList} ${styles.scrollSection}`}>
              {revisions.length > 0 ? (
                revisions.map((revision) => (
                  <div key={revision.timestamp} className={styles.revisionItem}>
                    <strong>{revision.label}</strong>
                    <span>{new Date(revision.timestamp).toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <p className={styles.helperText}>Belum ada autosave.</p>
              )}
            </div>
          </section>
        </aside>
      </form>

      {galleryModalOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button type="button" className={styles.close} onClick={() => setGalleryModalOpen(false)}>
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item: MediaLibraryItem) => {
                setGalleryImage(item);
                setImagePreview(item.url);
                setSelectedFile(null);
                setGalleryModalOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {contentGalleryOpen && (
        <div className={styles.modal}>
          <div className={styles.modalInner}>
            <button type="button" className={styles.close} onClick={() => setContentGalleryOpen(false)}>
              x
            </button>

            <GalleryPicker
              mode="select"
              onSelect={(item: MediaLibraryItem) => {
                setContent(
                  (prev) =>
                    `${prev}<p><img src="${item.url}" alt="${item.alt || ""}" /></p>`
                );
                setContentGalleryOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {toast ? (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      ) : null}
    </div>
  );
}
