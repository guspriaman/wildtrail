import React from "react";
import styles from "./Footer.module.scss";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrapper}>
        <ul className={styles.logoList}>
          <li><img src="/logo/destinasianLogoWht.png" alt="destinasianLogoWht" /></li>
          <li><img src="/logo/DAI_logo.png" alt="DAI_logo" /></li>
          <li><img src="/logo/daman_footer_logo.png" alt="daman_footer_logo" /></li>
          <li><img src="/logo/Prestige_logo.png" alt="Prestige_logo" /></li>
          <li><img src="/logo/Scop3_logo.png" alt="Scop3_logo" /></li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
