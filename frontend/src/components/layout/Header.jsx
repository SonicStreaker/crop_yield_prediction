import styles from "./Header.module.css";

const PAGE_META = {
  predict:  { title: "Yield Prediction",  subtitle: "Enter climate conditions to forecast crop output" },
  history:  { title: "Prediction History", subtitle: "Review past forecasts and accuracy trends" },
  insights: { title: "Insights",           subtitle: "Aggregated analytics across predictions" },
};

/**
 * Page header with title, subtitle, and model status badge.
 * @param {{ activeNav: string, modelOnline: boolean }} props
 */
export function Header({ activeNav, modelOnline }) {
  const meta = PAGE_META[activeNav] ?? PAGE_META.predict;

  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{meta.title}</h1>
        <p className={styles.subtitle}>{meta.subtitle}</p>
      </div>
      <div className={`${styles.statusBadge} ${modelOnline ? styles.online : styles.offline}`}>
        <span className={styles.statusDot} />
        <span>{modelOnline ? "Model Online" : "Model Offline"}</span>
      </div>
    </header>
  );
}
