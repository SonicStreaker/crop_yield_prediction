import styles from "./Badge.module.css";

const VARIANTS = {
  High:    { cls: styles.high,    label: "High Confidence"   },
  Medium:  { cls: styles.medium,  label: "Medium Confidence" },
  Low:     { cls: styles.low,     label: "Low Confidence"    },
  VALID:   { cls: styles.valid,   label: "Valid"             },
  WARNING: { cls: styles.warning, label: "Warning"           },
};

/**
 * Displays a styled confidence/status badge chip.
 * @param {{ value: "High"|"Medium"|"Low"|"VALID"|"WARNING" }} props
 */
export function Badge({ value }) {
  const variant = VARIANTS[value] ?? { cls: styles.default, label: value };

  return (
    <span className={`${styles.badge} ${variant.cls}`}>
      <span className={styles.dot} />
      {variant.label}
    </span>
  );
}
