'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./componentHomepages.module.scss";

export default function ComponentHomepages() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(0);

  // FETCH DATA
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/homepages/published");
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Gagal load homepage slider", e);
      }
    }
    load();
  }, []);

  // AUTO SLIDE
  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => nextSlide(), 6000);
    return () => clearInterval(timer);
  }, [items, active]);

  const nextSlide = () => setActive((prev) => (prev + 1) % items.length);
  const prevSlide = () =>
    setActive((prev) => (prev - 1 + items.length) % items.length);

  if (!items.length) return null;

  return (
    <section className={styles.wrapper}>
      {/* SLIDER TRACK */}
      <div
        className={styles.track}
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={styles.slide}
            style={{ backgroundImage: `url(${item.background_image})` }}
          >
            <Link href={item.title_link || "#"} className={styles.overlay}>
              <div className={styles.container}>
                <div className={styles.inner}>
                  {/* LEFT TEXT */}
                  <div className={styles.text}>
                    <h1 className={styles.title}>{item.title}</h1>
                    <p className={styles.description}>{item.description}</p>
                  </div>

                  {/* RIGHT IMAGE */}
                  {item.featured_image && (
                    <div className={styles.imageWrap}>
                      <img
                        src={item.featured_image}
                        alt={item.title}
                        className={styles.featured}
                      />
                    </div>
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* NAV BUTTON */}
      <button className={`${styles.nav} ${styles.prev}`} onClick={prevSlide}>
        ‹
      </button>
      <button className={`${styles.nav} ${styles.next}`} onClick={nextSlide}>
        ›
      </button>

      {/* DOT INDICATOR */}
      <div className={styles.dots}>
        {items.map((_, index) => (
          <span
            key={index}
            className={`${styles.dot} ${index === active ? styles.activeDot : ""}`}
          />
        ))}
      </div>
    </section>
  );
}
