import { useState, useCallback, useEffect } from "react";
import { Activity, BarChart2, Layers } from "lucide-react";

import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { StatCard } from "./components/ui/StatCard";
import { CropSelector } from "./components/CropSelector";
import { PredictionForm } from "./components/PredictionForm";
import { ResultPanel } from "./components/ResultPanel";
import { ConditionQuality } from "./components/ConditionQuality";
import { HistoryTable } from "./components/HistoryTable";

import { usePrediction } from "./hooks/usePrediction";
import { useHistory } from "./hooks/useHistory";
import { fetchCrops } from "./api/predictions";

import { CROPS_FALLBACK } from "./constants/crops";
import { PREDICTION_FIELDS, formatYield, hgHaToTha } from "./constants/fields";

import styles from "./App.module.css";

// ─── Initial input state ────────────────────────────────────────────────────
const initialInputs = Object.fromEntries(
  PREDICTION_FIELDS.map((f) => [f.id, f.default])
);

export default function App() {
  const [activeNav,     setActiveNav]     = useState("predict");
  const [crops,         setCrops]         = useState(CROPS_FALLBACK);
  const [selectedCrop,  setSelectedCrop]  = useState(CROPS_FALLBACK[0].id);
  const [inputs,        setInputs]        = useState(initialInputs);
  const [historyKey,    setHistoryKey]    = useState(0);
  const [modelOnline,   setModelOnline]   = useState(true);

  const { result, loading, error, predict } = usePrediction();
  const { history, loading: histLoading, error: histError, reload } = useHistory(historyKey);

  // ── Load crop list from API on mount ──────────────────────────────────────
  useEffect(() => {
    fetchCrops()
      .then((data) => {
        if (data && data.length > 0) {
          setCrops(data);
          setSelectedCrop(data[0].id);
          setModelOnline(true);
        }
      })
      .catch(() => {
        // Fallback already set; mark offline only if predict also fails
      });
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────
  function handleInputChange(id, value) {
    setInputs((prev) => ({ ...prev, [id]: value }));
  }

  async function handleSubmit() {
    const data = await predict({
      crop:        selectedCrop,
      temperature: inputs.temperature,
      rainfall:    inputs.rainfall,
    });

    if (data) {
      setModelOnline(true);
      // Bump key to trigger history re-fetch
      setHistoryKey((k) => k + 1);
    } else {
      setModelOnline(false);
    }
  }

  // ── Derived stats ─────────────────────────────────────────────────────────
  const totalPredictions = history.length;

  const avgConfidenceText =
    history.length > 0
      ? (() => {
          const scores = { High: 3, Medium: 2, Low: 1 };
          const avg = history.reduce((a, r) => a + (scores[r.confidence] ?? 2), 0) / history.length;
          if (avg >= 2.5) return "High";
          if (avg >= 1.5) return "Medium";
          return "Low";
        })()
      : "—";

  const bestYield =
    history.length > 0
      ? formatYield(Math.max(...history.map((h) => h.predicted_yield ?? 0)))
      : "—";

  const selectedCropObj = crops.find((c) => c.id === selectedCrop) ?? crops[0];

  return (
    <div className={styles.layout}>
      <Sidebar activeNav={activeNav} onNavChange={setActiveNav} />

      <main className={styles.main}>
        <Header activeNav={activeNav} modelOnline={modelOnline} />

        {/* Stat strip */}
        <div className={styles.statStrip}>
          <StatCard
            label="Total Predictions"
            value={totalPredictions || "0"}
            icon={<Activity size={16} strokeWidth={2} />}
          />
          <StatCard
            label="Avg Confidence"
            value={avgConfidenceText}
            icon={<BarChart2 size={16} strokeWidth={2} />}
          />
          <StatCard
            label="Best Yield"
            value={bestYield}
            unit={bestYield !== "—" ? "t/ha" : ""}
            icon={<Layers size={16} strokeWidth={2} />}
          />
          <StatCard
            label="Supported Crops"
            value={crops.length}
          />
        </div>

        {/* Content grid */}
        {activeNav === "predict" && (
          <div className={styles.contentGrid}>
            {/* Left: inputs */}
            <div className={styles.leftCol}>
              <div className={styles.card}>
                <CropSelector
                  crops={crops}
                  selected={selectedCrop}
                  onSelect={setSelectedCrop}
                />
              </div>
              <div className={styles.card}>
                <PredictionForm
                  inputs={inputs}
                  onInputChange={handleInputChange}
                  onSubmit={handleSubmit}
                  loading={loading}
                  error={error}
                />
              </div>
            </div>

            {/* Right: result + quality */}
            <div className={styles.rightCol}>
              <ResultPanel
                result={result}
                loading={loading}
                selectedCropLabel={selectedCropObj?.label ?? selectedCrop}
              />
              <ConditionQuality inputs={inputs} />
            </div>
          </div>
        )}

        {/* History / Insights tabs */}
        {(activeNav === "history" || activeNav === "insights") && (
          <div className={styles.fullWidth}>
            {activeNav === "history" && (
              <HistoryTable
                history={history}
                loading={histLoading}
                error={histError}
                onReload={reload}
              />
            )}
            {activeNav === "insights" && (
              <div className={styles.insightsPlaceholder}>
                <p className={styles.insightsTitle}>Insights coming soon</p>
                <p className={styles.insightsSub}>
                  Run predictions to build up enough data for aggregated analytics.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Always-visible history at bottom of predict view */}
        {activeNav === "predict" && (
          <HistoryTable
            history={history}
            loading={histLoading}
            error={histError}
            onReload={reload}
          />
        )}
      </main>
    </div>
  );
}