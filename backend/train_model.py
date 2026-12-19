
import os
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(
    BASE_DIR, "habitat_data", "habitat_training_dataset.csv"
)
MODEL_FILE = os.path.join(BASE_DIR, "habitat_model.pkl")

def main():

    print("\nWILDEDGE RANDOM FOREST TRAINING")
    print("--------------------------------")

    df = pd.read_csv(DATA_FILE)

    features = [
        "annual_mean_temperature",
        "annual_precipitation",
        "elevation"
    ]

    X = df[features]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.25,
        random_state=42,
        stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=5,
        random_state=42,
        class_weight="balanced"
    )

    print("Training model...")
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    print("\nMODEL EVALUATION")
    print("Accuracy:", round(accuracy_score(y_test, predictions), 3))
    print("\nClassification Report:")
    print(classification_report(y_test, predictions))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, predictions))

    bundle = {
        "model": model,
        "features": features
    }

    joblib.dump(bundle, MODEL_FILE)

    print("\nSUCCESS!")
    print("Model saved:", MODEL_FILE)
    print("--------------------------------")


if __name__ == "__main__":
    main()
