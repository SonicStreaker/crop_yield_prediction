import pandas as pd
from pathlib import Path

# ======================
# LOAD TRAINING DATA
# ======================
BASE_DIR = Path(__file__).resolve().parents[1]

DATA = BASE_DIR / "data/processed/global_cleaned.csv"

df = pd.read_csv(DATA)

# ======================
# TRAINING RANGES
# ======================
RANGES = {

    # Tropical agriculture ranges
    "t2m": (20, 35),

    # Annual rainfall (mm)
    "prectotcorr": (300, 4000),

    # Soil pH
    "ph": (4.0, 8.0),

    # Nitrogen
    "nitrogen": (10, 400),

    # Soil organic carbon
    "soc": (5, 400)
}

# ======================
# VALIDATION FUNCTION
# ======================
def validate_inputs(
    temperature,
    rainfall,
    ph,
    nitrogen,
    soc
):

    warnings = []

    # Temperature
    low, high = RANGES["t2m"]

    if temperature < low or temperature > high:
        warnings.append(
            f"Temperature outside trained range ({low:.1f} - {high:.1f})"
        )

    # Rainfall
    low, high = RANGES["prectotcorr"]

    if rainfall < low or rainfall > high:
        warnings.append(
            f"Rainfall outside trained range ({low:.1f} - {high:.1f})"
        )

    # pH
    low, high = RANGES["ph"]

    if ph < low or ph > high:
        warnings.append(
            f"Soil pH outside realistic range ({low} - {high})"
        )

    # Nitrogen
    low, high = RANGES["nitrogen"]

    if nitrogen < low or nitrogen > high:
        warnings.append(
            f"Nitrogen outside realistic range ({low} - {high})"
        )

    # SOC
    low, high = RANGES["soc"]

    if soc < low or soc > high:
        warnings.append(
            f"SOC outside realistic range ({low} - {high})"
        )

    # Final status
    if len(warnings) == 0:
        status = "VALID"

    else:
        status = "WARNING"

    return {
        "status": status,
        "warnings": warnings
    }


# ======================
# TEST
# ======================
if __name__ == "__main__":

    result = validate_inputs(
        temperature=27,
        rainfall=1200,
        ph=6.2,
        nitrogen=110,
        soc=120
    )

    print(result)