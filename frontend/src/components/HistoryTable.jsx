import { RefreshCw } from "lucide-react";
import { formatYield } from "../constants/fields";
import styles from "./HistoryTable.module.css";

const CONFIDENCE_COLORS = {
  High:   { color: "var(--color-confidence-high)",   bg: "var(--color-accent-light)" },
  Medium: { color: "var(--color-confidence-medium)", bg: "var(--color-warning-light)" },
  Low:    { color: "var(--color-confidence-low)",     bg: "var(--color-danger-light)"  },
};

/**
 * Table of recent predictions pulled from the /history endpoint.
 * @param {{
 *   history: Array,
 *   loading: boolean,
 *   error: string|null,
 *   onReload: () => void
 * }} props
 */
export function HistoryTable({ history, loading, error, onReload }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.tableHeader}>
        <span className="section-label">Recent Predictions</span>
        <button
          className={styles.reloadBtn}
          onClick={onReload}
          aria-label="Reload history"
          disabled={loading}
        >
          <RefreshCw
            size={13}
            strokeWidth={2.5}
            className={loading ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <p className={styles.errorMsg}>{error}</p>
      )}

      {!error && history.length === 0 && !loading && (
        <p className={styles.emptyMsg}>
          No predictions yet. Run your first forecast above.
        </p>
      )}

      {history.length > 0 && (
        <div className={styles.scrollWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {["Crop", "Temp (°C)", "Rainfall (mm)", "Yield (t/ha)", "Confidence", "Date"].map((h) => (
                  <th key={h} className={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((row, i) => {
                const conf = CONFIDENCE_COLORS[row.confidence] ?? CONFIDENCE_COLORS.Medium;
                const displayDate = row.timestamp
                  ? new Date(row.timestamp).toLocaleDateString("en-GB", {
                      day: "2-digit", month: "short", year: "2-digit",
                    })
                  : "—";

                return (
                  <tr key={i} className={styles.tr}>
                    <td className={styles.td}>
                      <span className={styles.cropCell}>{row.crop}</span>
                    </td>
                    <td className={styles.td}>{row.temperature}</td>
                    <td className={styles.td}>{row.rainfall}</td>
                    <td className={styles.td}>
                      <span className={styles.yieldVal}>
                        {formatYield(row.predicted_yield)}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span
                        className={styles.confBadge}
                        style={{ color: conf.color, background: conf.bg }}
                      >
                        {row.confidence}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.dateCell}>{displayDate}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
