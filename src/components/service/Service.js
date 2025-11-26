import Image from "next/image";
import styles from "./Service.module.scss";

export default function Service() {
  return (
    <section className={styles.serviceSection}>
      <div className="container">

        <div className={styles.row}>

          {/* LEFT TEXT */}
          <div className={styles.colLeft}>
            <h2 className={styles.title}>Our Service</h2>

            <div className={styles.text}>
              <p>
                PT. Yodiko Prima Jaya menyediakan layanan pembangunan konstruksi yang berfokus pada kualitas dan ketepatan standar pengerjaan di setiap proyek.
              </p>
              <p>
                Didukung tenaga ahli, sistem manajemen yang rapi, dan penggunaan material berkualitas tinggi, kami memastikan setiap hasil akhir memiliki nilai fungsionalitas dan estetika maksimal.
              </p>
            </div>
          </div>

          {/* RIGHT IMAGES */}
          <div className={styles.colRight}>
            <div className={styles.imageBox}>
              <Image 
                src="/images/kontruksi.jpg"
                alt="Service Construction"
                width={650}
                height={450}
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
            </div>

            <div className={styles.imageBox}>
              <Image 
                src="/images/kontruksi.jpg"
                alt="Service Construction 2"
                width={650}
                height={450}
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
