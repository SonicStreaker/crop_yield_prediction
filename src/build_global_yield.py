import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
INPUT = BASE_DIR / "data/raw/yield.csv"
OUTPUT = BASE_DIR / "data/processed/global_yield.csv"

def main():
    df = pd.read_csv(INPUT)

    # Keep only yield
    df = df[df["Element"] == "Yield"]

    # Keep only crops of interest
    crops = ["Maize", "Rice, paddy", "Cassava"]
    df = df[df["Item"].isin(crops)]

    # Keep needed columns
    df = df[["Area", "Year", "Item", "Value"]]

    # Rename
    df = df.rename(columns={
        "Area": "country",
        "Year": "year",
        "Item": "crop",
        "Value": "yield"
    })

    # Clean
    df["crop"] = df["crop"].str.lower().str.strip()
    df["country"] = df["country"].str.lower().str.strip()
    df["yield"] = pd.to_numeric(df["yield"], errors="coerce")

    df = df.dropna()

    # Save
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUTPUT, index=False)

    print("✅ Global yield dataset ready")
    print(df.head())
    print(f"\nShape: {df.shape}")

if __name__ == "__main__":
    main()