import React from "react";
import styles from "./About.module.scss";

const About = () => {
  return (
    <section className={styles.aboutSection}>
      <div className={styles.wrapper}>
        <h2>ABOUT DESTINASIAN MEDIA GROUP</h2>

        <div className={styles.aboutText}>
          <p>
            DestinAsian Media Group is a leading travel and lifestyle publisher serving affluent and 
            influential readers around the world. DestinAsian Media Group is the parent company of 
            DestinAsian, DestinAsian Indonesia, Prestige Indonesia and DA MAN, with products appearing 
            in both print and digital formats.
          </p>

          <p>
            Established in 2001, DestinAsian Media Group is based out of Jakarta, Indonesia, with 
            offices and representation in Singapore and throughout the Asia-Pacific region.
          </p>
        </div>
      </div>

      <div className={styles.mapArea}>
        <iframe 
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.4007762676274!2d106.81309727645777!3d-6.2107548937771115!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f6aa0ce995f9%3A0xed935b94a739c157!2sBatavia%20Tower!5e0!3m2!1sen!2sid!4v1762503770242!5m2!1sen!2sid"
          width="100%" 
          height="450" 
          style={{ border: 0 }} 
          allowFullScreen="" 
          loading="lazy">
        </iframe>
      </div>
    </section>
  );
};

export default About;
