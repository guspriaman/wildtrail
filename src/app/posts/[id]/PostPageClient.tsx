"use client";

import { useMemo } from "react";
import Link from "next/link";
import PostDetail from "@/src/components/post/PostDetail";
import CommentForm from "@/src/components/comments/CommentForm";
import CommentList from "@/src/components/comments/CommentList";
import LikeButton from "@/src/components/button/LikeButton";
import RelatedByCategory from "@/src/components/RelatedPosts/RelatedByCategory";
import RelatedByTags from "@/src/components/RelatedPosts/RelatedByTags";
import type { PostRecord, PostWithMetrics, Tag } from "@/src/types/content";

type PublicPost = PostRecord & {
  tags: Tag[];
};

interface PostPageClientProps {
  postId: string;
  post: PublicPost;
  recentPosts: PostWithMetrics[];
}

export default function PostPageClient({
  postId,
  post,
  recentPosts,
}: PostPageClientProps) {
  const tagNames = useMemo(() => post.tags?.map((tag) => tag.name).slice(0, 4) ?? [], [post.tags]);

  return (
    <div className="postPage">
      <div className="pageLayout">
        <div className="articleColumn">
          <PostDetail post={post} />

          <section className="engagementSection">
            <div className="engagementHeader">
              <span>Reader Reaction</span>
              <p>Appreciate this story and keep the editorial momentum moving.</p>
            </div>
            <LikeButton postId={postId} postTitle={post.title} />
          </section>

          <section className="relatedSection">
            <div className="readingHeader">
              <span>Keep Reading</span>
              <h2>More stories for your next scroll</h2>
            </div>
          </section>

          <section className="related">
            <RelatedByCategory postId={postId} />
            <RelatedByTags postId={postId} />
          </section>

          {Boolean(post.allow_comments) && (
            <>
              <hr />

              <div className="commentHeader">
                <span>Conversation</span>
                <h2 className="commentTitle">Comments from readers</h2>
              </div>

              <CommentForm postId={postId} />
              <CommentList postId={postId} />
            </>
          )}
        </div>

        <aside className="sidebarColumn">
          <section className="sidebarCard">
            <span className="sidebarLabel">About WildTrail</span>
            <h3>Editorial notes from the nature desk.</h3>
            <p>
              WildTrail merangkai kisah jalur alam, pantai, gunung, hutan, dan
              lanskap terbuka dengan ritme yang lambat, visual, dan penuh rasa hadir.
            </p>
          </section>

          <section className="sidebarCard">
            <span className="sidebarLabel">Story Snapshot</span>
            <div className="snapshotList">
              <div>
                <span>Author</span>
                <strong>{post.author_name || "WildTrail Desk"}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{post.category_name || "Editorial Feature"}</strong>
              </div>
              <div>
                <span>Visibility</span>
                <strong>{post.visibility || "public"}</strong>
              </div>
              <div>
                <span>Tags</span>
                <strong>{tagNames.length ? tagNames.join(", ") : "No tags"}</strong>
              </div>
            </div>
          </section>

          {recentPosts.length ? (
            <section className="sidebarCard">
              <span className="sidebarLabel">Recent Posts</span>
              <div className="recentList">
                {recentPosts.map((item) => (
                  <Link key={item.id} href={`/posts/${item.id}`} className="recentItem">
                    <strong>{item.title}</strong>
                    <span>{item.category_name || "Travel Story"}</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section className="sidebarCard">
            <span className="sidebarLabel">Follow Us</span>
            <div className="followList">
              <Link href="/" aria-label="WildTrail Home">Home</Link>
              <Link href="/posts" aria-label="WildTrail Posts">Posts</Link>
              <Link href="/category" aria-label="WildTrail Categories">Categories</Link>
              <Link href="/tags" aria-label="WildTrail Tags">Tags</Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
