import { PREDICTION_FIELDS } from "../constants/fields";
import styles from "./ConditionQuality.module.css";

/**
 * Compute a 0–100 quality score for a given field value.
 */
function qualityScore(fieldId, value) {
  const field = PREDICTION_FIELDS.find((f) => f.id === fieldId);
  if (!field) return 50;
  const { min: recMin, max: recMax } = field.recommended;

  if (value >= recMin && value <= recMax) {
    // Within optimal — scale to 75–100 based on how centred it is
    const mid = (recMin + recMax) / 2;
    const halfRange = (recMax - recMin) / 2;
    const distFromMid = Math.abs(value - mid);
    return Math.round(100 - (distFromMid / halfRange) * 25);
  }

  // Outside optimal — scale from 0–75 based on distance from boundary
  const overRange = field.max - field.min;
  const distFromRange =
    value < recMin
      ? recMin - value
      : value - recMax;
  const normalised = Math.min(distFromRange / (overRange * 0.3), 1);
  return Math.round(74 - normalised * 74);
}

const QUALITY_LABELS = {
  temperature: "Temperature",
  rainfall:    "Rainfall",
};

/**
 * Animated progress bars showing input quality scores.
 * @param {{ inputs: Record<string, number> }} props
 */
export function ConditionQuality({ inputs }) {
  const items = PREDICTION_FIELDS.map((f) => ({
    id:    f.id,
    label: QUALITY_LABELS[f.id] ?? f.label,
    score: qualityScore(f.id, inputs[f.id]),
  }));

  function scoreColor(score) {
    if (score >= 75) return "var(--color-accent)";
    if (score >= 45) return "var(--color-warning)";
    return "var(--color-danger)";
  }

  function scoreLabel(score) {
    if (score >= 75) return "Optimal";
    if (score >= 45) return "Acceptable";
    return "Poor";
  }

  return (
    <div className={styles.wrapper}>
      <span className="section-label">Condition Quality</span>
      <div className={styles.items}>
        {items.map(({ id, label, score }) => (
          <div key={id} className={styles.item}>
            <div className={styles.itemHeader}>
              <span className={styles.itemLabel}>{label}</span>
              <div className={styles.itemRight}>
                <span
                  className={styles.itemScore}
                  style={{ color: scoreColor(score) }}
                >
                  {score}%
                </span>
                <span
                  className={styles.itemTag}
                  style={{
                    color: scoreColor(score),
                    background: `color-mix(in srgb, ${scoreColor(score)} 10%, white)`,
                  }}
                >
                  {scoreLabel(score)}
                </span>
              </div>
            </div>
            <div className={styles.bar}>
              <div
                className={styles.fill}
                style={{
                  width: `${score}%`,
                  background: scoreColor(score),
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
