
import requests

url = "https://api.gbif.org/v1/occurrence/search"

params = {
    "taxonKey": "398D9",
    "checklistKey": "7ddf754f-d193-4cc9-b351-99906754a03b",
    "country": "IN",
    "hasCoordinate": "true",
    "occurrenceStatus": "PRESENT",
    "limit": 1
}

try:
    print("Testing GBIF connection...")

    response = requests.get(
        url,
        params=params,
        timeout=(10, 20),
        headers={"User-Agent": "WildEdge-Hackathon/1.0"}
    )

    print("HTTP status:", response.status_code)
    response.raise_for_status()

    data = response.json()

    print("Matching records:", data.get("count"))
    print("Sample record:")

    for record in data.get("results", []):
        print("Species:", record.get("scientificName"))
        print("Latitude:", record.get("decimalLatitude"))
        print("Longitude:", record.get("decimalLongitude"))

except requests.exceptions.Timeout:
    print("GBIF API timed out. Try again later.")

except requests.exceptions.RequestException as error:
    print("API error:", error)
