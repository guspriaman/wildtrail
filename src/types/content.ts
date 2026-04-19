export type TagType = "topic" | "location" | "season";

export interface Tag {
  id: number;
  name: string;
  slug: string;
  type: TagType;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface StoryCategory {
  id: number;
  name: string;
  slug: string;
}

export type CommentStatus = "pending" | "approved" | "spam";

export interface CommentRecord {
  id: number;
  post_id: number;
  parent_id: number | null;
  user_name: string;
  user_email: string;
  comment: string;
  ip_address: string;
  user_agent: string;
  status: CommentStatus;
  created_at?: string;
}

export interface LikeSummaryRow {
  id: number;
  title: string;
  total_likes: number;
}

export type PostStatus = "draft" | "published" | "scheduled";
export type PostVisibility = "public" | "private";
export type StoryType = "media" | "embed";
export type PinnedMediaType = "image" | "video";

export interface PostRecord {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  seo_title?: string | null;
  meta_description?: string | null;
  featured_image: string | null;
  category_id: number | null;
  status: PostStatus;
  visibility?: PostVisibility;
  allow_comments?: number | boolean;
  is_featured?: number | boolean;
  template?: string | null;
  author_name?: string | null;
  last_edited_by?: string | null;
  publish_at: string | null;
  created_at?: string;
  updated_at?: string;
  category_name?: string | null;
  category_slug?: string | null;
}

export interface PostWithTagSummary extends PostRecord {
  tags?: string | null;
}

export interface PostWithMetrics extends PostRecord {
  likes?: number;
  comment_count?: number;
}

export interface RelatedPost extends PostRecord {
  likes?: number;
}

export interface PostTagLinkRow {
  tag_id: number;
}

export interface StoryRecord {
  id: number;
  title: string;
  slug: string;
  story_category_id: number;
  type: StoryType;
  embed_url: string | null;
  featured_media: string | null | Record<string, unknown> | unknown[];
  status: PostStatus;
  publish_at: string | null;
  created_at?: string;
  updated_at?: string;
  story_category_name?: string | null;
  story_category_slug?: string | null;
}

export interface HomepageRecord {
  id: number;
  title: string;
  title_link: string;
  description: string;
  featured_image: string | null;
  background_image: string | null;
  status: PostStatus;
  publish_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MediaLibraryItem {
  id: number;
  filename: string;
  url: string;
  mime: string;
  title: string | null;
  alt: string | null;
  created_at?: string;
}

export interface PinnedPostRecord extends PostRecord {
  pin_id: number;
  post_id: number;
  media_type: PinnedMediaType;
  media_url: string | null;
  sort_order: number;
}

export interface ResultRow {
  result: number;
}

export interface CountRow {
  total: number;
}
