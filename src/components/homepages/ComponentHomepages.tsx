/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./componentHomepages.module.scss";
import type { HomepageRecord } from "@/src/types/content";

export default function ComponentHomepages() {
  const [items, setItems] = useState<HomepageRecord[]>([]);
  const [active, setActive] = useState(0);

  const nextSlide = () => {
    setActive((prev) => (prev + 1) % items.length);
  };

  const prevSlide = () => {
    setActive((prev) => (prev - 1 + items.length) % items.length);
  };

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const res = await fetch("/api/homepages/published");
        const data = (await res.json()) as HomepageRecord[];
        if (mounted) {
          setItems(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Gagal load homepage slider", error);
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (items.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className={styles.wrapper}>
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
                  <div className={styles.text}>
                    <h1 className={styles.title}>{item.title}</h1>
                    <p className={styles.description}>{item.description}</p>
                  </div>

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

      <button className={`${styles.nav} ${styles.prev}`} onClick={prevSlide}>
        {"<"}
      </button>
      <button className={`${styles.nav} ${styles.next}`} onClick={nextSlide}>
        {">"}
      </button>

      <div className={styles.dots}>
        {items.map((item, index) => (
          <span
            key={item.id}
            className={`${styles.dot} ${index === active ? styles.activeDot : ""}`}
          />
        ))}
      </div>
    </section>
  );
}
