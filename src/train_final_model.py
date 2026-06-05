import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor

from xgboost import XGBRegressor

# ======================
# PATHS
# ======================
BASE_DIR = Path(__file__).resolve().parents[1]

DATA = BASE_DIR / "data/processed/global_cleaned.csv"

MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)

# ======================
# LOAD
# ======================
df = pd.read_csv(DATA)

print("Dataset shape:", df.shape)

# ======================
# FEATURE ENGINEERING
# ======================
df["t2m_sq"] = df["t2m"] ** 2
df["rain_sq"] = df["prectotcorr"] ** 2

# ======================
# ENCODE CATEGORICALS
# ======================
df = pd.get_dummies(df, columns=["crop", "country"])

# ======================
# FEATURES / TARGET
# ======================
X = df.drop(columns=[
    "yield",
    "year",
    "soc",
    "ph",
    "nitrogen"
])

y = df["yield"]

# Save feature columns
feature_columns = X.columns.tolist()

# ======================
# TRAIN TEST SPLIT
# ======================
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("Train shape:", X_train.shape)
print("Test shape:", X_test.shape)

# ======================
# MODELS
# ======================
models = {
    "LinearRegression": LinearRegression(),

    "RandomForest": RandomForestRegressor(
        n_estimators=300,
        random_state=42
    ),

    "GradientBoosting": GradientBoostingRegressor(
        n_estimators=300,
        learning_rate=0.05,
        random_state=42
    ),

    "XGBoost": XGBRegressor(
        n_estimators=300,
        learning_rate=0.05,
        max_depth=6,
        random_state=42
    )
}

# ======================
# TRAINING
# ======================
results = []

best_model = None
best_r2 = -999
best_name = None

for name, model in models.items():

    print(f"\nTraining {name}...")

    model.fit(X_train, y_train)

    preds = model.predict(X_test)

    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)

    results.append((name, mae, r2))

    print(f"{name}")
    print(f"MAE: {mae:.2f}")
    print(f"R2: {r2:.4f}")

    if r2 > best_r2:
        best_r2 = r2
        best_model = model
        best_name = name

# ======================
# SAVE BEST MODEL
# ======================
joblib.dump(best_model, MODEL_DIR / "best_model.pkl")
joblib.dump(feature_columns, MODEL_DIR / "feature_columns.pkl")

print("\n======================")
print(f"✅ Best Model: {best_name}")
print(f"✅ Best R2: {best_r2:.4f}")
print("======================")

print("\n✅ Model saved:")
print("models/best_model.pkl")

print("\n✅ Feature columns saved:")
print("models/feature_columns.pkl")