"use client";

export default function CategoryContent({
  category,
  posts,
  guides,
  postsDone,
  guidesDone,
  loadMorePosts,
  loadMoreGuides,
}) {
  /** GET PRIMARY CATEGORY NAME */
  const getPrimaryCategory = (item) => {
    const categories =
      item._embedded?.["wp:term"]?.flatMap((t) =>
        t.filter((c) => c.taxonomy === "category")
      ) || [];
    return categories[0]?.name || "";
  };

  /** IMAGE WRAPPER 4:3 */
  const ImageWrapper = ({ src, alt }) => (
    <div
      style={{
        width: "100%",
        position: "relative",
        paddingTop: "75%",
        overflow: "hidden",
        borderRadius: "10px",
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1 dangerouslySetInnerHTML={{ __html: category.name }} />
      {category.description && (
        <p dangerouslySetInnerHTML={{ __html: category.description }} />
      )}

      {/* POSTS */}
      <h2 style={{ marginTop: "40px" }}>Posts in this category</h2>
      <div style={gridStyle}>
        {posts.map((post) => {
          const img =
            post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
          const primaryCat = getPrimaryCategory(post);
          return (
            <article
              key={post.id}
              style={{
                border: "1px solid #ddd",
                padding: "15px",
                borderRadius: "10px",
              }}
            >
              {img && <ImageWrapper src={img} alt={post.title.rendered} />}
              {primaryCat && (
                <p
                  style={{
                    fontSize: "12px",
                    color: "#888",
                    marginBottom: "4px",
                  }}
                >
                  {primaryCat}
                </p>
              )}
              <h3
                dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                style={{ marginTop: "4px" }}
              />
              {post.excerpt?.rendered && (
                <p
                  dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                  style={{ fontSize: "14px", marginTop: "6px" }}
                />
              )}
              <a
                href={post.link}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: "10px",
                  padding: "10px 15px",
                  backgroundColor: "#50c5b6",
                  color: "#fff",
                  borderRadius: "5px",
                }}
              >
                Read More
              </a>
            </article>
          );
        })}
      </div>
      {!postsDone && (
        <div style={{ marginTop: "25px", textAlign: "center" }}>
          <button
            onClick={loadMorePosts}
            style={{
              padding: "12px 20px",
              background: "#50c5b6",
              color: "white",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Load More Posts
          </button>
        </div>
      )}

      {/* GUIDES */}
      {guides.length > 0 && (
        <>
          <h2 style={{ marginTop: "40px" }}>Travel Guides in this category</h2>
          <div style={gridStyle}>
            {guides.map((guide) => {
              const img =
                guide?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
              const primaryCat = getPrimaryCategory(guide);
              return (
                <article
                  key={guide.id}
                  style={{
                    border: "1px solid #ddd",
                    padding: "15px",
                    borderRadius: "10px",
                  }}
                >
                  {img && <ImageWrapper src={img} alt={guide.title.rendered} />}
                  {primaryCat && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#888",
                        marginBottom: "4px",
                      }}
                    >
                      {primaryCat}
                    </p>
                  )}
                  <h3
                    dangerouslySetInnerHTML={{ __html: guide.title.rendered }}
                    style={{ marginTop: "4px" }}
                  />
                  {guide.excerpt?.rendered && (
                    <p
                      dangerouslySetInnerHTML={{
                        __html: guide.excerpt.rendered,
                      }}
                      style={{ fontSize: "14px", marginTop: "6px" }}
                    />
                  )}
                  <a
                    href={guide.link}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-block",
                      marginTop: "10px",
                      padding: "10px 15px",
                      backgroundColor: "#50c5b6",
                      color: "#fff",
                      borderRadius: "5px",
                    }}
                  >
                    Read More
                  </a>
                </article>
              );
            })}
          </div>
          {!guidesDone && (
            <div style={{ marginTop: "25px", textAlign: "center" }}>
              <button
                onClick={loadMoreGuides}
                style={{
                  padding: "12px 20px",
                  background: "#50c5b6",
                  color: "white",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Load More Guides
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
