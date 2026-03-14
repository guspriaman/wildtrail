"use client";

import Image from "next/image";
import styles from "./Hero.module.scss";

interface HeroProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  imageSrc?: string;
}

export default function Hero({
  title = "Selamat Datang di Website Kami",
  subtitle = "Solusi terbaik untuk kebutuhan Anda",
  buttonText = "Pelajari Lebih Lanjut",
  buttonLink = "#",
  imageSrc = "/media/1764749814812-bali.jpeg",
}: HeroProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
          <a href={buttonLink} className={styles.button}>
            {buttonText}
          </a>
        </div>

        <div className={styles.imageWrapper}>
          <Image
            src={imageSrc}
            alt="Hero Image"
            fill
            style={{ objectFit: "cover" }}
            priority
          />
        </div>
      </div>
    </section>
  );
}
