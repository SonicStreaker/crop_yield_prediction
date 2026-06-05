import joblib
import pandas as pd
from pathlib import Path


from src.validation import validate_inputs
from src.similarity_engine import check_similarity
from src.feedback import save_prediction

# ======================
# PATHS
# ======================
BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_PATH = BASE_DIR / "models/best_model.pkl"
FEATURES_PATH = BASE_DIR / "models/feature_columns.pkl"

# ======================
# LOAD MODEL
# ======================
model = joblib.load(MODEL_PATH)
feature_columns = joblib.load(FEATURES_PATH)

# ======================
# PREDICTION FUNCTION
# ======================
def predict_yield(
    crop,
    temperature,
    rainfall
):

    # ======================
    # FIXED TROPICAL VALUES
    # ======================
    ph = 6.0
    nitrogen = 118
    soc = 120

    # ======================
    # VALIDATION
    # ======================
    validation = validate_inputs(
        temperature=temperature,
        rainfall=rainfall,
        ph=ph,
        nitrogen=nitrogen,
        soc=soc
    )

    # ======================
    # SIMILARITY CHECK
    # ======================
    similarity = check_similarity(
        temperature=temperature,
        rainfall=rainfall
    )

    # ======================
    # DERIVED FEATURES
    # ======================
    temp_range = 25
    rain_intensity = rainfall / 365

    # ======================
    # BUILD INPUT
    # ======================
    input_data = {

        # climate
        "t2m": temperature,
        "t2m_max": temperature + 5,
        "t2m_min": temperature - 5,
        "prectotcorr": rainfall,
        "allsky_sfc_sw_dwn": 20,
        "ws2m": 2,

        # soil
        "soc": soc,
        "ph": ph,
        "nitrogen": nitrogen,

        # engineered
        "temp_range": temp_range,
        "rain_intensity": rain_intensity,

        # polynomial features
        "t2m_sq": temperature ** 2,
        "rain_sq": rainfall ** 2
    }

    # ======================
    # CROP ENCODING
    # ======================
    crop_columns = [
        c for c in feature_columns
        if c.startswith("crop_")
    ]

    for col in crop_columns:
        input_data[col] = 0

    crop_col = f"crop_{crop.lower()}"

    if crop_col in input_data:
        input_data[crop_col] = 1

    # ======================
    # COUNTRY ENCODING
    # ======================
    country_columns = [
        c for c in feature_columns
        if c.startswith("country_")
    ]

    for col in country_columns:
        input_data[col] = 0

    # simulate nigeria context
    if "country_nigeria" in input_data:
        input_data["country_nigeria"] = 1

    # ======================
    # CREATE DATAFRAME
    # ======================
    input_df = pd.DataFrame([input_data])

    # ======================
    # ALIGN FEATURES
    # ======================
    for col in feature_columns:

        if col not in input_df.columns:
            input_df[col] = 0

    input_df = input_df[feature_columns]

    # ======================
    # PREDICT
    # ======================
    prediction = model.predict(input_df)[0]

    # ======================
    # SAVE FEEDBACK
    # ======================
    save_prediction(
        crop=crop,
        temperature=temperature,
        rainfall=rainfall,
        predicted_yield=round(float(prediction), 2),
        confidence=similarity["confidence"],
        distance=similarity["distance"]
    )

    # ======================
    # RETURN RESULT
    # ======================
    return {

        "crop": crop,

        "predicted_yield": round(
            float(prediction),
            2
        ),

        "confidence": similarity["confidence"],

        "distance": similarity["distance"],

        "validation": validation["status"],

        "warnings": validation["warnings"]
    }

# ======================
# TEST
# ======================
if __name__ == "__main__":

    result = predict_yield(
        crop="maize",
        temperature=25.5,
        rainfall=1200
    )

    print(result)