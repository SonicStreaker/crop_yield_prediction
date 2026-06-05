import { BarChart2, Clock, Cpu, Leaf, Sprout, TreePine } from "lucide-react";
import styles from "./Sidebar.module.css";

const NAV_ITEMS = [
  { id: "predict",  label: "Predict Yield",  Icon: Cpu   },
  { id: "history",  label: "History",         Icon: Clock },
  { id: "insights", label: "Insights",        Icon: BarChart2 },
];

const CROP_ICONS = { Sprout, Leaf, TreePine };

/**
 * Application sidebar — brand, navigation, and season status widget.
 * @param {{ activeNav: string, onNavChange: (id: string) => void }} props
 */
export function Sidebar({ activeNav, onNavChange }) {
  const now = new Date();
  const month = now.getMonth(); // 0-11
  // Northern hemisphere growing season (Apr–Oct)
  const inSeason = month >= 3 && month <= 9;
  const seasonProgress = inSeason
    ? Math.round(((month - 3) / 6) * 100)
    : 0;

  return (
    <aside className={styles.sidebar}>
      {/* Brand */}
      <div className={styles.brand}>
        <div className={styles.brandIcon}>
          <Leaf size={18} strokeWidth={2} color="#fff" />
        </div>
        <div className={styles.brandText}>
          <span className={styles.brandName}>CropSight</span>
          <span className={styles.brandTag}>YIELD INTELLIGENCE</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className={styles.nav} aria-label="Main navigation">
        <span className={styles.navLabel}>Main Menu</span>
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`${styles.navItem} ${activeNav === id ? styles.navItemActive : ""}`}
            onClick={() => onNavChange(id)}
            aria-current={activeNav === id ? "page" : undefined}
          >
            <Icon size={16} strokeWidth={2} className={styles.navIcon} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Season status */}
      <div className={styles.season}>
        <div className={styles.seasonHeader}>
          <span className={styles.seasonTitle}>Growing Season</span>
          <span className={`${styles.seasonStatus} ${inSeason ? styles.seasonActive : styles.seasonOff}`}>
            {inSeason ? "Active" : "Off-season"}
          </span>
        </div>
        <div className={styles.seasonBar}>
          <div
            className={styles.seasonFill}
            style={{ width: `${inSeason ? seasonProgress : 100}%` }}
          />
        </div>
        <p className={styles.seasonNote}>
          {inSeason
            ? `${seasonProgress}% of season elapsed`
            : "Next season starts April"}
        </p>
      </div>
    </aside>
  );
}
