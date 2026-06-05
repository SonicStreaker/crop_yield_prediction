import { Zap } from "lucide-react";
import { SliderInput } from "./ui/SliderInput";
import { Spinner } from "./ui/Spinner";
import { PREDICTION_FIELDS } from "../constants/fields";
import styles from "./PredictionForm.module.css";

/**
 * Climate input form — sliders + submit button.
 * @param {{
 *   inputs: Record<string, number>,
 *   onInputChange: (id: string, value: number) => void,
 *   onSubmit: () => void,
 *   loading: boolean,
 *   error: string | null
 * }} props
 */
export function PredictionForm({ inputs, onInputChange, onSubmit, loading, error }) {
  function handleSubmit(e) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <span className="section-label" style={{ marginBottom: 18, display: "block" }}>
        Climate Conditions
      </span>

      {PREDICTION_FIELDS.map((field) => (
        <SliderInput
          key={field.id}
          field={field}
          value={inputs[field.id]}
          onChange={(val) => onInputChange(field.id, val)}
        />
      ))}

      {error && (
        <p className={styles.errorMsg} role="alert">{error}</p>
      )}

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <Spinner size={17} />
            <span>Analyzing data...</span>
          </>
        ) : (
          <>
            <Zap size={17} strokeWidth={2.5} />
            <span>Run Prediction</span>
          </>
        )}
      </button>
    </form>
  );
}
