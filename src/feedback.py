import pandas as pd
from pathlib import Path
from datetime import datetime

# ======================
# PATHS
# ======================
BASE_DIR = Path(__file__).resolve().parents[1]

FEEDBACK_DIR = BASE_DIR / "data/feedback"
FEEDBACK_DIR.mkdir(exist_ok=True)

LOG_FILE = FEEDBACK_DIR / "predictions_log.csv"

# ======================
# SAVE PREDICTION
# ======================
def save_prediction(
    crop,
    temperature,
    rainfall,
    predicted_yield,
    confidence,
    distance
):

    # ======================
    # RECORD
    # ======================
    record = pd.DataFrame([{
        "timestamp": datetime.now(),

        "crop": crop,

        "temperature": temperature,
        "rainfall": rainfall,

        "predicted_yield": predicted_yield,

        "confidence": confidence,
        "distance": distance
    }])

    # ======================
    # APPEND TO CSV
    # ======================
    if LOG_FILE.exists():

        existing = pd.read_csv(LOG_FILE)

        updated = pd.concat(
            [existing, record],
            ignore_index=True
        )

        updated.to_csv(LOG_FILE, index=False)

    else:
        record.to_csv(LOG_FILE, index=False)

    return True


# ======================
# TEST
# ======================
if __name__ == "__main__":

    save_prediction(
        crop="maize",
        temperature=25.5,
        rainfall=1200,
        predicted_yield=17544,
        confidence="High",
        distance=1.1
    )

    print("✅ Prediction logged")