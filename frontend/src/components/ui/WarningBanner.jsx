import { AlertTriangle } from "lucide-react";
import styles from "./WarningBanner.module.css";

/**
 * Displays a list of validation warnings from the API response.
 * @param {{ warnings: string[] }} props
 */
export function WarningBanner({ warnings }) {
  if (!warnings || warnings.length === 0) return null;

  return (
    <div className={styles.banner} role="alert">
      <div className={styles.header}>
        <AlertTriangle size={15} strokeWidth={2.5} />
        <span>Prediction advisory</span>
      </div>
      <ul className={styles.list}>
        {warnings.map((w, i) => (
          <li key={i}>{w}</li>
        ))}
      </ul>
    </div>
  );
}
