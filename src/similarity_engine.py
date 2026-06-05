import pandas as pd
from pathlib import Path

from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import NearestNeighbors

# ======================
# PATH
# ======================
BASE_DIR = Path(__file__).resolve().parents[1]

DATA = BASE_DIR / "data/processed/global_cleaned.csv"

# ======================
# LOAD DATA
# ======================
df = pd.read_csv(DATA)

# ======================
# FEATURES FOR SIMILARITY
# ======================
features = [
    "t2m",
    "prectotcorr",
    "temp_range",
    "rain_intensity"
]

X = df[features]

# ======================
# SCALE FEATURES
# ======================
scaler = StandardScaler()

X_scaled = scaler.fit_transform(X)

# ======================
# TRAIN KNN
# ======================
knn = NearestNeighbors(
    n_neighbors=5,
    metric="euclidean"
)

knn.fit(X_scaled)

# ======================
# SIMILARITY FUNCTION
# ======================
def check_similarity(
    temperature,
    rainfall
):

    # ======================
    # DERIVED FEATURES
    # ======================
    temp_range = 25
    rain_intensity = rainfall / 365

    # ======================
    # USER INPUT
    # ======================
    user_input = pd.DataFrame([{
        "t2m": temperature,
        "prectotcorr": rainfall,
        "temp_range": temp_range,
        "rain_intensity": rain_intensity
    }])

    # ======================
    # SCALE INPUT
    # ======================
    user_scaled = scaler.transform(user_input)

    # ======================
    # COMPUTE DISTANCE
    # ======================
    distances, indices = knn.kneighbors(user_scaled)

    avg_distance = distances.mean()

    # ======================
    # CONFIDENCE LEVELS
    # ======================
    if avg_distance < 5:
        confidence = "High"

    elif avg_distance < 10:
        confidence = "Medium"

    else:
        confidence = "Low"

    # ======================
    # RETURN
    # ======================
    return {
        "confidence": confidence,
        "distance": round(float(avg_distance), 4)
    }


# ======================
# TEST
# ======================
if __name__ == "__main__":

    result = check_similarity(
        temperature=27,
        rainfall=1200
    )

    print(result)