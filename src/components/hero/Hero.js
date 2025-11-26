"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import styles from "./Hero.module.scss";

const Hero = () => {
  const slides = [
    {
      img: "http://damg.destinasianmediagroup.com/wp-content/uploads/2025/11/DAMG.jpg",
      title: "WELCOME TO THE",
      desc: "DESTINASIAN MEDIA GROUP.",
      link: "#"
    },
    {
      img: "http://damg.destinasianmediagroup.com/wp-content/uploads/2025/11/DestinAsian.jpg",
      title: "DESTINASIAN",
      desc: "ASIA'S LEADING LUXURY AND LIFESTYLE MAGAZINE.",
      link: "https://destinasian.com/"
    },
    {
      img: "http://damg.destinasianmediagroup.com/wp-content/uploads/2025/11/DestinAsian-Indonesia.jpg",
      title: "DESTINASIAN INDONESIA",
      desc: "INDONESIA LUXURY TRAVEL MAGAZINE.",
      link: "https://destinasian.co.id/"
    },
    {
      img: "http://damg.destinasianmediagroup.com/wp-content/uploads/2025/11/da-man-1.jpg",
      title: "DA MAN",
      desc: "MEN'S FASHION & LIFESTYLE MAGAZINE.",
      link: "https://daman.co.id/"
    },
    {
      img: "http://damg.destinasianmediagroup.com/wp-content/uploads/2025/11/prestige_0.jpg",
      title: "PRESTIGE",
      desc: "INDONESIA'S DEFINITIVE & LIFESTYLE MAGAZINE.",
      link: "https://www.prestigeonline.com/id/"
    },
    {
      img: "http://damg.destinasianmediagroup.com/wp-content/uploads/2025/11/prestige_0.jpg",
      title: "SCOP3 GROUP",
      desc: "SCOP3 GROUP IS INDONESIA’S LEADING PUBLIC RELATIONS AND DESTINATION MARKETING AGENCY FOR HOSPITALITY AND LUXURY LIFESTYLE BRANDS.",
      link: "https://scop3group.com/"
    }
  ];

  return (
    <section className={styles.hero}>
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 4500, disableOnInteraction: false }}
        loop={true}
        className={styles.mySwiper}
      >
        {slides.map((s, i) => (
          <SwiperSlide key={i} className={styles.slide} style={{ backgroundImage: `url(${s.img})` }}>
            <div className={styles.content}>
              <h2>{s.title}</h2>
              <p>{s.desc}</p>
              <a href={s.link} className={styles.btn}>Read More</a>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default Hero;
