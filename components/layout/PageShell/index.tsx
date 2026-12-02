import React from "react";
import styles from "./styles.module.scss";

/**
 * Shared page shell: one scrolling container, one content width, one
 * bottom offset for the fixed tab bar, and a proper <main> landmark.
 */
export const PageShell: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <main id="container" className={`${styles.container} ${className ?? ""}`}>
    <div className={styles.content}>{children}</div>
  </main>
);

export default PageShell;
