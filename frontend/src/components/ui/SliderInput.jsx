import { useId } from "react";
import styles from "./SliderInput.module.css";

/**
 * Labeled range slider with an editable numeric input.
 * @param {{
 *   field: { id, label, unit, min, max, step, recommended },
 *   value: number,
 *   onChange: (value: number) => void
 * }} props
 */
export function SliderInput({ field, value, onChange }) {
  const id = useId();
  const pct = ((value - field.min) / (field.max - field.min)) * 100;
  const isOutOfRange =
    value < field.recommended.min || value > field.recommended.max;

  function handleRange(e) {
    onChange(parseFloat(e.target.value));
  }

  function handleNumber(e) {
    const num = parseFloat(e.target.value);
    if (!Number.isNaN(num)) {
      onChange(Math.min(field.max, Math.max(field.min, num)));
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <label htmlFor={id} className={styles.label}>
          {field.label}
          {isOutOfRange && (
            <span className={styles.rangeHint}>outside optimal range</span>
          )}
        </label>
        <div className={styles.valueGroup}>
          <input
            id={`${id}-number`}
            type="number"
            value={value}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={handleNumber}
            className={`${styles.numberInput} ${isOutOfRange ? styles.outOfRange : ""}`}
            aria-label={`${field.label} value`}
          />
          <span className={styles.unit}>{field.unit}</span>
        </div>
      </div>

      <div className={styles.track}>
        {/* Recommended range highlight */}
        <div
          className={styles.recommendedRange}
          style={{
            left: `${((field.recommended.min - field.min) / (field.max - field.min)) * 100}%`,
            right: `${100 - ((field.recommended.max - field.min) / (field.max - field.min)) * 100}%`,
          }}
        />
        {/* Fill */}
        <div className={styles.fill} style={{ width: `${pct}%` }} />
        {/* Native range — invisible, on top */}
        <input
          id={id}
          type="range"
          min={field.min}
          max={field.max}
          step={field.step}
          value={value}
          onChange={handleRange}
          className={styles.range}
          aria-label={field.label}
        />
        {/* Custom thumb */}
        <div
          className={`${styles.thumb} ${isOutOfRange ? styles.thumbWarning : ""}`}
          style={{ left: `${pct}%` }}
          aria-hidden="true"
        />
      </div>

      <div className={styles.minMax}>
        <span>{field.min}{field.unit}</span>
        <span className={styles.recommendedLabel}>
          Optimal: {field.recommended.min}–{field.recommended.max}{field.unit}
        </span>
        <span>{field.max}{field.unit}</span>
      </div>
    </div>
  );
}
