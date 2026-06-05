import { ScanLine } from "lucide-react";
import { YieldGauge } from "./YieldGauge";
import { Badge } from "./ui/Badge";
import { WarningBanner } from "./ui/WarningBanner";
import { formatYield, hgHaToTha } from "../constants/fields";
import emptyStateImg from "../assets/empty_state_farm.png";
import styles from "./ResultPanel.module.css";

/**
 * Displays the prediction result or an empty/loading state.
 * @param {{
 *   result: object | null,
 *   loading: boolean,
 *   selectedCropLabel: string
 * }} props
 */
export function ResultPanel({ result, loading, selectedCropLabel }) {
  if (!result && !loading) {
    return (
      <div className={styles.empty}>
        <img
          src={emptyStateImg}
          alt="Aerial view of farm fields — awaiting prediction"
          className={styles.emptyImg}
        />
        <div className={styles.emptyText}>
          <p className={styles.emptyTitle}>Ready to predict</p>
          <p className={styles.emptySubtitle}>
            Configure climate conditions and run the model
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`${styles.resultCard} ${styles.loadingState}`}>
        <div className={styles.loadingInner}>
          <ScanLine size={28} strokeWidth={1.5} color="rgba(255,255,255,0.5)" className={styles.scanIcon} />
          <p className={styles.loadingText}>Analyzing conditions…</p>
          <p className={styles.loadingSubtext}>Running ML inference on crop model</p>
        </div>
      </div>
    );
  }

  const yieldTha  = hgHaToTha(result.predicted_yield);
  const gaugeMax  = 12; // max t/ha for display

  return (
    <div className={`${styles.resultCard} fade-slide-up`}>
      <div className={styles.resultHeader}>
        <span className={styles.resultLabel}>Predicted Yield</span>
        <span className={styles.cropChip}>{selectedCropLabel}</span>
      </div>

      <div className={styles.gaugeWrap}>
        <YieldGauge value={yieldTha} max={gaugeMax} confidence={result.confidence} />
      </div>

      <div className={styles.badgeRow}>
        <Badge value={result.confidence} />
        <Badge value={result.validation} />
      </div>

      <div className={styles.metaGrid}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Raw Output</span>
          <span className={styles.metaValue}>
            {result.predicted_yield.toLocaleString(undefined, { maximumFractionDigits: 0 })} hg/ha
          </span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>KNN Distance</span>
          <span className={styles.metaValue}>{result.distance.toFixed(3)}</span>
        </div>
      </div>

      <WarningBanner warnings={result.warnings} />
    </div>
  );
}
