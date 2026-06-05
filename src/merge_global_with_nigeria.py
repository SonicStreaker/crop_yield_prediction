import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]

YIELD = BASE_DIR / "data/processed/global_yield.csv"
CLIMATE = BASE_DIR / "data/raw/NASA_POWER_climate_data.csv"
SOIL = BASE_DIR / "data/raw/soil_data_sampled.csv"

OUTPUT = BASE_DIR / "data/processed/global_final_dataset.csv"


# ======================
# CLIMATE (Nigeria only)
# ======================
def load_climate():
    df = pd.read_csv(CLIMATE, skiprows=14)

    df.replace(-999, pd.NA, inplace=True)

    df["date"] = pd.to_datetime(df["YEAR"], format="%Y") + pd.to_timedelta(df["DOY"] - 1, unit="D")
    df["year"] = df["date"].dt.year

    df = df.groupby("year").agg({
        "T2M": "mean",
        "T2M_MAX": "max",
        "T2M_MIN": "min",
        "PRECTOTCORR": "sum",
        "ALLSKY_SFC_SW_DWN": "mean",
        "WS2M": "mean"
    }).reset_index()

    df.columns = df.columns.str.lower()

    return df


# ======================
# SOIL (Nigeria average)
# ======================
def load_soil():
    df = pd.read_csv(SOIL)

    df["pH"] = df["pH"] / 10

    df = df[
        (df["pH"] > 3) & (df["pH"] < 9) &
        (df["SOC"] > 0) &
        (df["Nitrogen"] > 0)
    ]

    soil = df[["SOC", "pH", "Nitrogen"]].mean().to_frame().T
    soil.columns = soil.columns.str.lower()

    return soil


# ======================
# MERGE
# ======================
def merge_all(yield_df, climate, soil):
    df = pd.merge(yield_df, climate, on="year", how="inner")

    # attach Nigeria soil to ALL rows
    for col in soil.columns:
        df[col] = soil.iloc[0][col]

    # features
    df["temp_range"] = df["t2m_max"] - df["t2m_min"]
    df["rain_intensity"] = df["prectotcorr"] / 365

    return df


def main():
    yield_df = pd.read_csv(YIELD)
    climate = load_climate()
    soil = load_soil()

    final = merge_all(yield_df, climate, soil)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    final.to_csv(OUTPUT, index=False)

    print("✅ Global + Nigeria dataset ready")
    print(final.head())
    print(f"\nShape: {final.shape}")


if __name__ == "__main__":
    main()