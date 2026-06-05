import styles from "./Spinner.module.css";

/**
 * Animated loading spinner.
 * @param {{ size?: number, color?: string }} props
 */
export function Spinner({ size = 18, color = "currentColor" }) {
  return (
    <span
      className={styles.spinner}
      style={{ width: size, height: size, borderTopColor: color }}
      role="status"
      aria-label="Loading"
    />
  );
}
