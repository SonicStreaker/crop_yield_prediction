import styles from "./StatCard.module.css";

/**
 * Summary metric card — shows a label, large number, and optional unit/sub-label.
 * @param {{ label: string, value: string|number, unit?: string, sublabel?: string, icon?: React.ReactNode }} props
 */
export function StatCard({ label, value, unit, sublabel, icon }) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <div className={styles.value}>
        {value}
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
      {sublabel && <div className={styles.sublabel}>{sublabel}</div>}
    </div>
  );
}
