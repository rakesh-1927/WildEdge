
import os
import time
import random
import requests
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "habitat_data")

INPUT_FILE = os.path.join(DATA_DIR, "elephant_environment.csv")
OUTPUT_FILE = os.path.join(DATA_DIR, "habitat_training_dataset.csv")

BACKGROUND_SAMPLES = 100
random.seed(42)

session = requests.Session()
session.headers.update({
    "User-Agent": "WildEdge-Hackathon/1.0"
})


def get_environment(lat, lon):

    nasa_url = "https://power.larc.nasa.gov/api/temporal/climatology/point"

    response = session.get(
        nasa_url,
        params={
            "parameters": "T2M,PRECTOTCORR",
            "community": "AG",
            "latitude": lat,
            "longitude": lon,
            "format": "JSON"
        },
        timeout=40
    )
    response.raise_for_status()

    climate = response.json()["properties"]["parameter"]

    months = [
        ("JAN", 31), ("FEB", 28), ("MAR", 31),
        ("APR", 30), ("MAY", 31), ("JUN", 30),
        ("JUL", 31), ("AUG", 31), ("SEP", 30),
        ("OCT", 31), ("NOV", 30), ("DEC", 31)
    ]

    temperatures = climate["T2M"]
    rainfall = climate["PRECTOTCORR"]

    temperature_total = 0
    rainfall_total = 0
    total_days = 0

    for month, days in months:

        temp = float(temperatures[month])
        rain = float(rainfall[month])

        if temp == -999 or rain == -999:
            raise ValueError("Invalid climate data")

        temperature_total += temp * days
        rainfall_total += rain * days
        total_days += days

    elevation_response = session.get(
        "https://api.open-meteo.com/v1/elevation",
        params={
            "latitude": lat,
            "longitude": lon
        },
        timeout=40
    )
    elevation_response.raise_for_status()

    elevation = elevation_response.json()["elevation"][0]

    if elevation is None:
        raise ValueError("Elevation unavailable")

    return {
        "latitude": lat,
        "longitude": lon,
        "annual_mean_temperature": temperature_total / total_days,
        "annual_precipitation": rainfall_total,
        "elevation": float(elevation)
    }


def main():

    print("\nWILDEDGE TRAINING DATASET PREPARATION")
    print("--------------------------------------")

    if not os.path.exists(INPUT_FILE):
        print("ERROR: Environmental CSV not found.")
        return

    presence = pd.read_csv(INPUT_FILE)

    if len(presence) < 20:
        print("ERROR: Not enough occurrence records.")
        return

    presence = presence.drop_duplicates(
        subset=["latitude", "longitude"]
    )

    presence["label"] = 1

    print("Presence samples:", len(presence))

    # Generate background locations within India.
    # These are not confirmed elephant absences.
    background = []
    attempts = 0
    max_attempts = 1000

    while len(background) < BACKGROUND_SAMPLES and attempts < max_attempts:

        attempts += 1

        lat = random.uniform(8.0, 35.0)
        lon = random.uniform(68.0, 97.0)

        # Avoid locations very close to known occurrence points.
        nearby = (
            ((presence["latitude"] - lat).abs() < 0.15) &
            ((presence["longitude"] - lon).abs() < 0.15)
        ).any()

        if nearby:
            continue

        try:
            result = get_environment(lat, lon)
            result["label"] = 0
            background.append(result)

            print(
                f"Background {len(background)}/{BACKGROUND_SAMPLES} collected"
            )

        except Exception as error:
            print("Skipped:", error)

        time.sleep(0.3)

    if len(background) < 20:
        print("ERROR: Too few background samples collected.")
        return

    background_df = pd.DataFrame(background)

    # Keep only the model features and label.
    columns = [
        "latitude",
        "longitude",
        "annual_mean_temperature",
        "annual_precipitation",
        "elevation",
        "label"
    ]

    final_df = pd.concat(
        [presence[columns], background_df[columns]],
        ignore_index=True
    )

    final_df = final_df.sample(
        frac=1,
        random_state=42
    ).reset_index(drop=True)

    final_df.to_csv(OUTPUT_FILE, index=False)

    print("\n======================================")
    print("TRAINING DATASET CREATED")
    print("Total samples:", len(final_df))
    print("Occurrence samples:", (final_df["label"] == 1).sum())
    print("Background samples:", (final_df["label"] == 0).sum())
    print("Saved:", OUTPUT_FILE)
    print("======================================")


if __name__ == "__main__":
    main()
