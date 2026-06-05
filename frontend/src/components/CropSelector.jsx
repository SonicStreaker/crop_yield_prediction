import { Sprout, Leaf, TreePine, CheckCircle2 } from "lucide-react";
import styles from "./CropSelector.module.css";

const ICON_MAP = { Sprout, Leaf, TreePine };

/**
 * Grid of crop cards — each selectable with a visual active state.
 * @param {{
 *   crops: Array<{ id, label, icon, color }>,
 *   selected: string,
 *   onSelect: (id: string) => void
 * }} props
 */
export function CropSelector({ crops, selected, onSelect }) {
  return (
    <div className={styles.wrapper}>
      <span className="section-label">Select Crop</span>
      <div className={styles.grid}>
        {crops.map((crop) => {
          const Icon = ICON_MAP[crop.icon] ?? Sprout;
          const isActive = selected === crop.id;

          return (
            <button
              key={crop.id}
              className={`${styles.card} ${isActive ? styles.cardActive : ""}`}
              onClick={() => onSelect(crop.id)}
              aria-pressed={isActive}
              style={isActive ? { "--crop-color": crop.color } : {}}
            >
              <div className={`${styles.iconWrap} ${isActive ? styles.iconWrapActive : ""}`}>
                <Icon
                  size={22}
                  strokeWidth={1.75}
                  color={isActive ? crop.color : "var(--color-text-muted)"}
                />
              </div>
              <span className={`${styles.cropLabel} ${isActive ? styles.cropLabelActive : ""}`}
                style={isActive ? { color: crop.color } : {}}>
                {crop.label}
              </span>
              {isActive && (
                <CheckCircle2
                  size={14}
                  className={styles.check}
                  color={crop.color}
                  strokeWidth={2.5}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
