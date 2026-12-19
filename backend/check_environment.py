
import pandas as pd
import os

file_path = os.path.join(
    "habitat_data",
    "elephant_environment.csv"
)

df = pd.read_csv(file_path)

print("\n===== WILDEDGE ENVIRONMENT REPORT =====")

print("Total locations:", len(df))
print("\nMissing values:")
print(df.isnull().sum())

print("\nEnvironmental statistics:")
print(df[
    [
        "annual_mean_temperature",
        "annual_precipitation",
        "elevation"
    ]
].describe().round(2))

print("\n======================================")
