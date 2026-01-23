// "use client";

// import { useEffect, useState } from "react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Pagination, Navigation, Autoplay } from "swiper/modules";
// import "swiper/css";
// import "swiper/css/pagination";
// import "swiper/css/navigation";

// export default function WPHomepage() {
//   const [data, setData] = useState(null);

//   // Load homepage JSON
//   useEffect(() => {
//     async function load() {
//       const res = await fetch(
//         "https://testing.destinasian.com/wp-json/wp/v2/pages/27?acf_format=standard"
//       );
//       const json = await res.json();
//       setData(json);
//     }
//     load();
//   }, []);

//   if (!data) return <p>Loading...</p>;

//   const acf = data.acf;

//   // 🔥 Generate slide list otomatis
//   const slides = [];
//   for (let i = 1; i <= 10; i++) {
//     if (
//       acf[`desktop_slide_${i}`] ||
//       acf[`mobile_slide_${i}`] ||
//       acf[`video_${i}`]
//     ) {
//       slides.push({
//         type: acf[`type_slide_${i}`],
//         desktop: acf[`desktop_slide_${i}`],
//         mobile: acf[`mobile_slide_${i}`],
//         video: acf[`video_${i}`],
//         link: acf[`slide_link_${i}`],
//         caption: acf[`slide_caption_${i}`],
//         standfirst: acf[`slide_stand_first_${i}`],
//         category: acf[`slide_category_${i}`],
//         category_link: acf[`slide_category_link_${i}`],
//       });
//     }
//   }

//   return (
//     <div style={{ width: "100%", maxWidth: "100%", margin: "0 auto" }}>
//       <Swiper
//         modules={[Pagination, Navigation, Autoplay]}
//         pagination={{ clickable: true }}
//         navigation
//         autoplay={{ delay: 5000 }}
//         loop={true}
//         style={{ width: "100%", height: "600px" }}
//       >
//         {slides.map((item, idx) => {
//           const isVideo = item.type === "video";

//           return (
//             <SwiperSlide key={idx}>
//               {/* BACKGROUND */}
//               <div
//                 style={{
//                   width: "100%",
//                   height: "100%",
//                   position: "relative",
//                   overflow: "hidden",
//                 }}
//               >
//                 {isVideo ? (
//                   <video
//                     src={item.video}
//                     autoPlay
//                     loop
//                     muted
//                     playsInline
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "cover",
//                       position: "absolute",
//                       top: 0,
//                       left: 0,
//                     }}
//                   />
//                 ) : (
//                   <img
//                     src={item.desktop || item.mobile}
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       objectFit: "cover",
//                       position: "absolute",
//                       top: 0,
//                       left: 0,
//                     }}
//                   />
//                 )}

//                 {/* OVERLAY GRADIENT */}
//                 <div
//                   style={{
//                     position: "absolute",
//                     inset: 0,
//                     background:
//                       "linear-gradient(to bottom, rgba(0,0,0,0.0), rgba(0,0,0,0.6))",
//                   }}
//                 />

//                 {/* TEXT + BUTTON */}
//                 <div
//                   style={{
//                     position: "absolute",
//                     bottom: "60px",
//                     left: "50px",
//                     color: "white",
//                     maxWidth: "600px",
//                   }}
//                 >
//                   <h5
//                     style={{
//                       marginBottom: "5px",
//                       color: "#50c5b6",
//                       fontWeight: "bold",
//                       letterSpacing: "1px",
//                     }}
//                   >
//                     {item.category}
//                   </h5>

//                   <h2 style={{ marginBottom: "10px" }}>{item.caption}</h2>

//                   {item.standfirst && (
//                     <p
//                       style={{
//                         opacity: 0.9,
//                         marginBottom: "15px",
//                         fontSize: "18px",
//                       }}
//                     >
//                       {item.standfirst}
//                     </p>
//                   )}

//                   {item.link && (
//                     <a
//                       href={item.link}
//                       target="_blank"
//                       style={{
//                         display: "inline-block",
//                         padding: "12px 20px",
//                         background: "#50c5b6",
//                         borderRadius: "6px",
//                         color: "white",
//                         textDecoration: "none",
//                         fontWeight: "600",
//                       }}
//                     >
//                       Explore Now →
//                     </a>
//                   )}
//                 </div>
//               </div>
//             </SwiperSlide>
//           );
//         })}
//       </Swiper>
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Autoplay } from "swiper/modules";
import styles from "./HomePage.module.scss";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function WPHomepage() {
  const [data, setData] = useState(null);

  // Load ACF JSON
  useEffect(() => {
    async function load() {
      const res = await fetch(
        "https://backend.destinasian.co.id/wp-json/wp/v2/pages/70990?acf_format=standard"
      );
      const json = await res.json();
      setData(json);
    }
    load();
  }, []);

  if (!data) return <p>Loading...</p>;

  const acf = data.acf;

  // Buat array slide otomatis
  const slides = [];
  for (let i = 1; i <= 10; i++) {
    if (
      acf[`desktop_slide_${i}`] ||
      acf[`mobile_slide_${i}`] ||
      acf[`video_${i}`]
    ) {
      slides.push({
        type: acf[`type_slide_${i}`],
        desktop: acf[`desktop_slide_${i}`],
        mobile: acf[`mobile_slide_${i}`],
        video: acf[`video_${i}`],
        link: acf[`slide_link_${i}`],
        caption: acf[`slide_caption_${i}`],
        standfirst: acf[`slide_stand_first_${i}`],
        category: acf[`slide_category_${i}`],
      });
    }
  }

  return (
    <section className={styles.homePage}>
      <div className={styles.cardsWrapper}>
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000 }}
          loop
          spaceBetween={0}
          slidesPerView={1}
          className={styles.mySwiper}
        >
          {slides.map((slide, idx) => {
            const isVideo = slide.type === "video";
            const bgImage = slide.desktop || slide.mobile;

            return (
              <SwiperSlide key={idx}>
                <div className={styles.card}>
                  {/* BACKGROUND */}
                  <div className={styles.imageWrapper}>
                    {isVideo ? (
                      <video
                        src={slide.video}
                        autoPlay
                        loop
                        muted
                        playsInline
                      />
                    ) : (
                      <img src={bgImage} alt={slide.caption} />
                    )}
                  </div>

                  {/* CONTENT */}
                  <div className={styles.content}>
                    <div className={styles.category}>{slide.category}</div>

                    <h3 className={styles.postTitle}>{slide.caption}</h3>

                    {slide.standfirst && (
                      <div className={styles.description}>
                        {slide.standfirst}
                      </div>
                    )}

                    {slide.link && (
                      <a href={slide.link} className={styles.button}>
                        Explore Now →
                      </a>
                    )}
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
}
