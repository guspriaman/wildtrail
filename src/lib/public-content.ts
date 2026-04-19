import { db, ensurePinnedPostsSchema, ensurePostSchema } from "@/src/lib/db";
import type {
  Category,
  HomepageRecord,
  PinnedPostRecord,
  PostWithMetrics,
  PostWithTagSummary,
  StoryRecord,
  Tag,
} from "@/src/types/content";

export async function getPublishedPosts(): Promise<PostWithMetrics[]> {
  await ensurePostSchema();

  const [rows] = await db.query(`
    SELECT 
      p.id,
      p.title,
      p.slug,
      p.content,
      p.excerpt,
      p.seo_title,
      p.meta_description,
      p.featured_image,
      p.category_id,
      p.status,
      p.visibility,
      p.allow_comments,
      p.is_featured,
      p.template,
      p.author_name,
      p.last_edited_by,
      p.publish_at,
      p.created_at,
      p.updated_at,
      c.name AS category_name,
      c.slug AS category_slug,
      COALESCE(pls.total_likes, 0) AS likes,
      COUNT(cmt.id) AS comment_count
    FROM posts p
    LEFT JOIN categories c 
      ON c.id = p.category_id
    LEFT JOIN post_likes_summary pls
      ON pls.post_id = p.id
    LEFT JOIN comments cmt
      ON cmt.post_id = p.id
    WHERE
      p.visibility = 'public'
      AND (
        p.status = 'published'
        OR (
          p.status = 'scheduled'
          AND p.publish_at IS NOT NULL
          AND p.publish_at <= NOW()
        )
      )
    GROUP BY
      p.id
    ORDER BY
      COALESCE(p.publish_at, p.created_at) DESC
  `);

  return (rows as PostWithMetrics[]) || [];
}

export async function searchPublishedPosts(
  search: string
): Promise<PostWithMetrics[]> {
  await ensurePostSchema();
  const keyword = `%${search.trim()}%`;

  const [rows] = await db.query(
    `
    SELECT 
      p.id,
      p.title,
      p.slug,
      p.content,
      p.excerpt,
      p.seo_title,
      p.meta_description,
      p.featured_image,
      p.category_id,
      p.status,
      p.visibility,
      p.allow_comments,
      p.is_featured,
      p.template,
      p.author_name,
      p.last_edited_by,
      p.publish_at,
      p.created_at,
      p.updated_at,
      c.name AS category_name,
      c.slug AS category_slug,
      COALESCE(pls.total_likes, 0) AS likes,
      COUNT(cmt.id) AS comment_count
    FROM posts p
    LEFT JOIN categories c 
      ON c.id = p.category_id
    LEFT JOIN post_likes_summary pls
      ON pls.post_id = p.id
    LEFT JOIN comments cmt
      ON cmt.post_id = p.id
    WHERE
      p.visibility = 'public'
      AND (
        p.status = 'published'
        OR (
          p.status = 'scheduled'
          AND p.publish_at IS NOT NULL
          AND p.publish_at <= NOW()
        )
      )
      AND (
        p.title LIKE ?
        OR p.excerpt LIKE ?
        OR p.content LIKE ?
        OR c.name LIKE ?
      )
    GROUP BY
      p.id
    ORDER BY
      COALESCE(p.publish_at, p.created_at) DESC
    `,
    [keyword, keyword, keyword, keyword]
  );

  return (rows as PostWithMetrics[]) || [];
}

export async function getHomepagePosts(): Promise<PostWithTagSummary[]> {
  await ensurePostSchema();

  const [rows] = await db.query(`
    SELECT 
      p.id,
      p.title,
      p.slug,
      p.content,
      p.excerpt,
      p.seo_title,
      p.meta_description,
      p.featured_image,
      p.category_id,
      p.status,
      p.visibility,
      p.allow_comments,
      p.is_featured,
      p.template,
      p.author_name,
      p.last_edited_by,
      p.publish_at,
      p.created_at,
      p.updated_at,
      c.name AS category_name,
      c.slug AS category_slug,
      GROUP_CONCAT(DISTINCT t.name ORDER BY t.name ASC SEPARATOR ', ') AS tags
    FROM posts p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN post_tags pt ON pt.post_id = p.id
    LEFT JOIN tags t ON t.id = pt.tag_id
    WHERE p.visibility = 'public'
      AND p.status = 'published'
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `);

  return rows as PostWithTagSummary[];
}

export async function getPublicCategories(): Promise<Category[]> {
  const [rows] = await db.query<Category[]>(
    "SELECT id, name, slug FROM categories ORDER BY name ASC"
  );
  return rows;
}

export async function getPublicTags(): Promise<Tag[]> {
  const [rows] = await db.query<Tag[]>(
    "SELECT id, name, slug, type FROM tags ORDER BY name ASC"
  );
  return rows;
}

export async function getPublishedHomepageSlides(): Promise<HomepageRecord[]> {
  const [rows] = await db.query(`
    SELECT
      id,
      title,
      title_link,
      description,
      featured_image,
      background_image,
      status,
      publish_at,
      created_at,
      updated_at
    FROM homepages
    WHERE
      status = 'published'
      OR (
        status = 'scheduled'
        AND publish_at IS NOT NULL
        AND publish_at <= NOW()
      )
    ORDER BY
      COALESCE(publish_at, created_at) DESC
  `);

  return (rows as HomepageRecord[]) || [];
}

type StoryMedia = {
  url: string;
  type?: string | null;
};

export type PublishedStory = StoryRecord & {
  featured_media?: StoryMedia | null;
};

export async function getPublishedStories(): Promise<PublishedStory[]> {
  const [rows] = await db.query(`
    SELECT
      s.id,
      s.title,
      s.slug,
      s.type,
      s.embed_url,
      s.featured_media,
      s.story_category_id,
      s.status,
      s.publish_at,
      s.created_at,
      s.updated_at,
      sc.name AS story_category_name
    FROM stories s
    LEFT JOIN story_categories sc
      ON sc.id = s.story_category_id
    WHERE
      s.status = 'published'
      OR (
        s.status = 'scheduled'
        AND s.publish_at IS NOT NULL
        AND s.publish_at <= NOW()
      )
    ORDER BY
      COALESCE(s.publish_at, s.created_at) DESC
  `);

  return ((rows as StoryRecord[]) || []).map((row) => ({
    ...row,
    featured_media: row.featured_media
      ? JSON.parse(row.featured_media as string)
      : null,
  }));
}

export async function getPinnedPosts(): Promise<PinnedPostRecord[]> {
  await ensurePinnedPostsSchema();

  const [rows] = await db.query<PinnedPostRecord[]>(
    `
    SELECT
      pp.id AS pin_id,
      pp.post_id,
      pp.media_type,
      pp.media_url,
      pp.sort_order,
      p.id,
      p.title,
      p.slug,
      p.content,
      p.excerpt,
      p.seo_title,
      p.meta_description,
      p.featured_image,
      p.category_id,
      p.status,
      p.visibility,
      p.allow_comments,
      p.is_featured,
      p.template,
      p.author_name,
      p.last_edited_by,
      p.publish_at,
      p.created_at,
      p.updated_at,
      c.name AS category_name,
      c.slug AS category_slug
    FROM pinned_posts pp
    INNER JOIN posts p ON p.id = pp.post_id
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.status = 'published'
      AND p.visibility = 'public'
    ORDER BY
      CASE WHEN pp.media_type = 'video' THEN 0 ELSE 1 END,
      pp.sort_order ASC,
      pp.updated_at DESC
    `
  );

  return rows || [];
}

export async function getRecentPublishedPosts(
  excludePostId?: string | number,
  limit = 4
): Promise<PostWithMetrics[]> {
  const posts = await getPublishedPosts();
  return posts
    .filter((item) => String(item.id) !== String(excludePostId))
    .slice(0, limit);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const [rows] = await db.query<Category[]>(
    "SELECT id, name, slug FROM categories WHERE slug = ? LIMIT 1",
    [slug]
  );

  return rows[0] || null;
}

export async function getPostsByCategory(
  category: string
): Promise<PostWithMetrics[]> {
  await ensurePostSchema();

  const isId = /^\d+$/.test(category);
  const query = `
    SELECT 
      p.id,
      p.title,
      p.slug,
      p.content,
      p.excerpt,
      p.seo_title,
      p.meta_description,
      p.featured_image,
      p.category_id,
      c.name AS category_name,
      c.slug AS category_slug,
      p.status,
      COALESCE(p.publish_at, p.created_at) AS publish_at
    FROM posts p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.status = 'published'
      AND p.visibility = 'public'
      AND ${isId ? "p.category_id = ?" : "c.slug = ?"}
    ORDER BY publish_at DESC
  `;

  const [rows] = await db.query(query, [category]);
  return (rows as PostWithMetrics[]) || [];
}

export async function getTagBySlugOrId(tagParam: string): Promise<Tag | null> {
  if (/^\d+-/.test(tagParam)) {
    tagParam = tagParam.split("-")[0];
  }

  const isId = /^\d+$/.test(tagParam);
  const [rows] = await db.query<Tag[]>(
    `SELECT id, name, slug, type FROM tags WHERE ${isId ? "id" : "slug"} = ? LIMIT 1`,
    [tagParam]
  );

  return rows[0] || null;
}

export async function getPostsByTag(tagParam: string): Promise<PostWithMetrics[]> {
  if (/^\d+-/.test(tagParam)) {
    tagParam = tagParam.split("-")[0];
  }

  const isId = /^\d+$/.test(tagParam);
  let query = `
    SELECT DISTINCT
      p.id,
      p.title,
      p.slug,
      p.content,
      p.excerpt,
      p.seo_title,
      p.meta_description,
      p.featured_image,
      p.category_id,
      c.name AS category_name,
      c.slug AS category_slug,
      p.status,
      COALESCE(p.publish_at, p.created_at) AS publish_at,
      GROUP_CONCAT(t.name SEPARATOR ', ') AS tags
    FROM posts p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN post_tags pt ON pt.post_id = p.id
    LEFT JOIN tags t ON t.id = pt.tag_id
    WHERE p.status = 'published'
      AND p.visibility = 'public'
      AND ${isId ? "t.id = ?" : "t.slug = ?"}
    GROUP BY p.id
    ORDER BY publish_at DESC
  `;

  const [rows] = await db.query(query, [tagParam]);
  return (rows as PostWithMetrics[]) || [];
}
