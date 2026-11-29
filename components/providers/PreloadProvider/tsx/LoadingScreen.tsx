import { usePreloader } from "..";
import styles from "./styles.module.scss";
import logoIcon from "@/assets/brand/giftstar-logo-exact-512.png";

export const LoadingScreen = () => {
  const { progress } = usePreloader();

  return (
    <div className={styles.loadingScreen}>
      <div className={styles.loadingContent}>
        <div className={styles.planeScene}>
          <svg className={styles.planePath} viewBox="0 0 260 150" fill="none">
            <path
              d="M8 128C48 104 66 60 108 52c38-7 54 30 88 18 22-8 38-26 52-44"
              stroke="rgba(127, 212, 255, 0.45)"
              strokeWidth="2"
              strokeDasharray="2 8"
              strokeLinecap="round"
            />
          </svg>
          <span className={styles.planeGlow} />
          <img className={styles.plane} src={logoIcon} alt="" />
        </div>
        <div className={styles.progressWrapper}>
          <div
            className={styles.progressBar}
            style={{ width: `${progress}%` }}
          ></div>
          <span className={styles.progressText}>{progress.toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
};
