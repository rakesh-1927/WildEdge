
import csv
import os

file_path = os.path.join(
    "habitat_data",
    "gbif_asian_elephant.csv"
)

total = 0
missing_coordinates = 0
invalid_coordinates = 0
valid_coordinates = 0
seen = set()
duplicates = 0

with open(file_path, "r", encoding="utf-8-sig") as file:
    reader = csv.DictReader(file)

    for row in reader:
        total += 1

        lat = row.get("latitude", "").strip()
        lon = row.get("longitude", "").strip()

        if not lat or not lon:
            missing_coordinates += 1
            continue

        try:
            lat = float(lat)
            lon = float(lon)

            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                invalid_coordinates += 1
                continue

            valid_coordinates += 1

            location = (lat, lon)

            if location in seen:
                duplicates += 1
            else:
                seen.add(location)

        except ValueError:
            invalid_coordinates += 1

print("\n===== WILDEDGE DATASET REPORT =====")
print("Total records:", total)
print("Valid coordinates:", valid_coordinates)
print("Missing coordinates:", missing_coordinates)
print("Invalid coordinates:", invalid_coordinates)
print("Duplicate locations:", duplicates)
print("===================================")
