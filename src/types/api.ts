import type { AuthUser, UserIdRow } from "@/src/types/user";
import type {
  Tag,
  TagType,
  Category,
  StoryCategory,
  CommentRecord,
  LikeSummaryRow,
  PostStatus,
  PostVisibility,
  RelatedPost,
  PostRecord,
  StoryRecord,
  StoryType,
  HomepageRecord,
  MediaLibraryItem,
  PinnedMediaType,
  PinnedPostRecord,
} from "@/src/types/content";

export interface ApiErrorResponse {
  error: string;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface UsersListResponse {
  users: AuthUser[];
}

export interface UserResponse {
  user: AuthUser;
}

export type ExistingUserIdsResponse = UserIdRow[];

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TagsListResponse {
  data: Tag[];
  pagination: PaginationMeta;
}

export interface CategoryListResponse {
  data: Category[];
}

export interface TagResponse extends Tag {}

export interface CreateTagBody {
  name: string;
  type?: TagType;
}

export interface UpdateTagBody {
  name: string;
  slug?: string;
  type?: TagType;
}

export interface CreateCategoryBody {
  name: string;
  slug: string;
}

export interface StoryCategoryBody {
  name: string;
  slug: string;
}

export interface CommentBody {
  post_id: number;
  parent_id?: number | null;
  user_name: string;
  user_email: string;
  comment: string;
}

export interface CommentActionBody {
  id: number;
}

export interface LikeBody {
  post_id: number;
  post_title: string;
}

export interface TotalResponse {
  total: number;
}

export type StoryCategoryListResponse = StoryCategory[];
export type CommentsListResponse = CommentRecord[];
export type LikesSummaryResponse = LikeSummaryRow[];

export interface CreatePostBody {
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  seo_title?: string | null;
  meta_description?: string | null;
  featured_image: string;
  category_id?: number | null;
  status?: PostStatus;
  visibility?: PostVisibility;
  allow_comments?: boolean;
  is_featured?: boolean;
  template?: string | null;
  author_name?: string | null;
  last_edited_by?: string | null;
  publish_at?: string | null;
  tagIds?: number[];
}

export interface UpdatePostBody {
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  seo_title?: string | null;
  meta_description?: string | null;
  featured_image?: string | null;
  category_id?: number | null;
  status?: PostStatus;
  visibility?: PostVisibility;
  allow_comments?: boolean;
  is_featured?: boolean;
  template?: string | null;
  author_name?: string | null;
  last_edited_by?: string | null;
  publish_at?: string | null;
}

export interface PinnedPostBody {
  id?: number;
  post_id: number;
  media_type: PinnedMediaType;
  media_url?: string | null;
  sort_order: number;
}

export interface TagIdsBody {
  tagIds: number[];
}

export interface RelatedPostsResponse {
  category: RelatedPost[];
  tags: RelatedPost[];
  trending: RelatedPost[];
  popular: RelatedPost[];
}

export interface CreateStoryBody {
  title: string;
  slug: string;
  story_category_id: number;
  type?: StoryType;
  embed_url?: string | null;
  featured_media?: unknown[] | Record<string, unknown> | null;
  status?: PostStatus;
  publish_at?: string | null;
}

export interface UpdateStoryBody {
  title?: string;
  slug?: string;
  story_category_id?: number | null;
  type?: StoryType;
  embed_url?: string | null;
  featured_media?: unknown[] | Record<string, unknown> | null;
}

export type StoriesResponse = StoryRecord[];

export interface HomepageBody {
  title: string;
  title_link: string;
  description: string;
  featured_image?: string | null;
  background_image?: string | null;
  status?: PostStatus;
  publish_at?: string | null;
}

export interface GalleryListResponse {
  success: boolean;
  data: MediaLibraryItem[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

export interface GalleryMutationResponse {
  success: boolean;
  reused?: boolean;
  data?: MediaLibraryItem;
  error?: string;
}

export interface GalleryUpdateBody {
  id: number;
  title?: string | null;
  alt?: string | null;
  url?: string | null;
}

export interface GalleryDeleteBody {
  id: number;
}

export interface PinnedPostsResponse {
  items: PinnedPostRecord[];
}

export interface UploadResponse {
  success: boolean;
  url?: string;
  error?: string;
  details?: string;
}

export interface TestDbResponse {
  success: boolean;
  result?: number;
  error?: string;
}
