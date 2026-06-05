# src/clean_global_dataset.py

import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
DATA = BASE_DIR / "data/processed/global_final_dataset.csv"
OUTPUT = BASE_DIR / "data/processed/global_cleaned.csv"


def remove_outliers(df):
    for col in ["yield", "t2m", "prectotcorr"]:
        q1 = df[col].quantile(0.25)
        q3 = df[col].quantile(0.75)
        iqr = q3 - q1

        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr

        df = df[(df[col] >= lower) & (df[col] <= upper)]

    return df


def main():
    df = pd.read_csv(DATA)

    print("Original shape:", df.shape)

    # Drop missing values
    df = df.dropna()

    print("After dropna:", df.shape)

    # Remove invalid yields
    df = df[df["yield"] > 0]

    # Remove outliers
    df = remove_outliers(df)

    print("After outlier removal:", df.shape)

    # Reset index
    df = df.reset_index(drop=True)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUTPUT, index=False)

    print("✅ Clean dataset saved")
    print(df.head())


if __name__ == "__main__":
    main()