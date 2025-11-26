import Image from "next/image";
import styles from "./Sertifikat.module.scss";

export default function Sertifikat() {
  return (
    <section className={styles.sertifikatSection}>
      <div className="container">

        <h2 className={styles.title}>Sertifikat & Legalitas</h2>

        <p className={styles.desc}>
          PT. Yodiko Prima Jaya telah memenuhi standar legalitas perusahaan konstruksi
          dan memiliki sertifikat resmi pendukung operasional sebagai bukti integritas dan profesionalisme.
        </p>

        {/* 3 sertifikat image */}
        <div className={styles.certificateRow}>
          <Image src="/images/kontruksi.jpg" alt="Sertifikat 1" width={400} height={500} />
          <Image src="/images/kontruksi.jpg" alt="Sertifikat 2" width={400} height={500} />
          <Image src="/images/kontruksi.jpg" alt="Sertifikat 3" width={400} height={500} />
        </div>

        {/* LOGO SLIDER AUTO MOVE */}
        <div className={styles.logoSliderWrapper}>
          <div className={styles.logoSliderTrack}>
            <Image src="/images/kontruksi.jpg" alt="Logo 1" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 2" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 3" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 4" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 5" width={150} height={80} />

            {/* duplicate supaya looping seamless */}
            <Image src="/images/kontruksi.jpg" alt="Logo 1" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 2" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 3" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 4" width={150} height={80} />
            <Image src="/images/kontruksi.jpg" alt="Logo 5" width={150} height={80} />
          </div>
        </div>

      </div>
    </section>
  );
}
