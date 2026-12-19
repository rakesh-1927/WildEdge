
import os
import time
import requests
import pandas as pd

# ==========================================
# WILDEDGE ENVIRONMENTAL DATA COLLECTOR
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "habitat_data")

INPUT_FILE = os.path.join(DATA_DIR, "gbif_asian_elephant.csv")
OUTPUT_FILE = os.path.join(DATA_DIR, "elephant_environment.csv")

SAMPLE_SIZE = 100

MONTHS = [
    ("JAN", 31), ("FEB", 28), ("MAR", 31),
    ("APR", 30), ("MAY", 31), ("JUN", 30),
    ("JUL", 31), ("AUG", 31), ("SEP", 30),
    ("OCT", 31), ("NOV", 30), ("DEC", 31)
]

session = requests.Session()
session.headers.update({
    "User-Agent": "WildEdge-Hackathon/1.0"
})


def get_monthly_values(data, parameter):
    """
    Supports NASA month keys such as JAN, FEB,
    and numeric keys such as 1, 01.
    """

    if parameter not in data:
        raise ValueError(
            f"NASA response missing parameter: {parameter}"
        )

    values = data[parameter]
    monthly = []

    for index, (month_name, days) in enumerate(MONTHS):

        possible_keys = [
            month_name,
            str(index + 1),
            f"{index + 1:02d}"
        ]

        value = None

        for key in possible_keys:
            if key in values:
                value = values[key]
                break

        if value is None:
            raise ValueError(
                f"Missing {month_name} value in {parameter}. "
                f"Available keys: {list(values.keys())}"
            )

        value = float(value)

        if pd.isna(value) or value == -999:
            raise ValueError(
                f"Invalid {parameter} value for {month_name}"
            )

        monthly.append((value, days))

    return monthly


def collect_environment(lat, lon):

    # NASA POWER historical climatology
    nasa_url = (
        "https://power.larc.nasa.gov/"
        "api/temporal/climatology/point"
    )

    nasa_params = {
        "parameters": "T2M,PRECTOTCORR",
        "community": "AG",
        "latitude": lat,
        "longitude": lon,
        "format": "JSON"
    }

    response = session.get(
        nasa_url,
        params=nasa_params,
        timeout=40
    )

    response.raise_for_status()

    nasa_data = response.json()
    climate = nasa_data["properties"]["parameter"]

    temperature = get_monthly_values(
        climate, "T2M"
    )

    rainfall = get_monthly_values(
        climate, "PRECTOTCORR"
    )

    total_days = sum(days for _, days in temperature)

    # Weighted annual mean temperature
    annual_temperature = sum(
        value * days
        for value, days in temperature
    ) / total_days

    # Monthly mean daily precipitation (mm/day)
    # converted into approximate annual precipitation (mm)
    annual_rainfall = sum(
        value * days
        for value, days in rainfall
    )

    # Open-Meteo elevation
    elevation_url = (
        "https://api.open-meteo.com/v1/elevation"
    )

    elevation_response = session.get(
        elevation_url,
        params={
            "latitude": lat,
            "longitude": lon
        },
        timeout=40
    )

    elevation_response.raise_for_status()

    elevation_data = elevation_response.json()
    elevation = elevation_data["elevation"][0]

    if elevation is None or pd.isna(elevation):
        raise ValueError("Elevation data unavailable")

    return {
        "latitude": lat,
        "longitude": lon,
        "annual_mean_temperature": annual_temperature,
        "annual_precipitation": annual_rainfall,
        "elevation": elevation
    }


def main():

    print("\nWILDEDGE ENVIRONMENTAL DATA COLLECTOR")
    print("--------------------------------------")

    if not os.path.exists(INPUT_FILE):
        print("ERROR: GBIF CSV file not found!")
        return

    df = pd.read_csv(INPUT_FILE)

    df = df.dropna(
        subset=["latitude", "longitude"]
    )

    df = df.drop_duplicates(
        subset=["latitude", "longitude"]
    )

    df = df.sample(
        n=min(SAMPLE_SIZE, len(df)),
        random_state=42
    ).reset_index(drop=True)

    print("Selected locations:", len(df))

    results = []

    for index, row in df.iterrows():

        lat = float(row["latitude"])
        lon = float(row["longitude"])

        print(
            f"\nProcessing {index + 1}/{len(df)}"
        )

        try:

            result = collect_environment(lat, lon)

            results.append(result)

            print("  Success")

        except Exception as error:

            print("  Failed:", error)

        time.sleep(0.5)

    if results:

        output_df = pd.DataFrame(results)

        output_df.to_csv(
            OUTPUT_FILE,
            index=False
        )

        print("\n======================================")
        print("SUCCESS!")
        print("Environmental locations:", len(output_df))
        print("Failed locations:", len(df) - len(output_df))
        print("Saved:", OUTPUT_FILE)
        print("======================================")

    else:

        print("\nNo environmental records collected.")


if __name__ == "__main__":
    main()
