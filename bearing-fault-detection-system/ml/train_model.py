import os
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


DATA_PATH = "processed/features.csv"

df = pd.read_csv(DATA_PATH)


features = [
    "Mean",
    "Std",
    "RMS",
    "Abs_Max",
    "Peak_to_Peak",
    "Kurtosis"
]


X = df[features]

y = df["Fault_Type"]


X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)


model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)


model.fit(X_train, y_train)


predictions = model.predict(X_test)


accuracy = accuracy_score(y_test, predictions)
correct = (y_test == predictions).sum()
incorrect = len(y_test) - correct

print("Correct predictions:", correct)
print("Incorrect predictions:", incorrect)
print("Total testing samples:", len(y_test))
print("Exact accuracy:", (correct / len(y_test)) * 100, "%")


print("\nModel Training Completed")
print("------------------------")

print("Training samples:", len(X_train))
print("Testing samples:", len(X_test))

print("Accuracy:", accuracy)

print("\nClassification Report:")
print(classification_report(y_test, predictions))


os.makedirs("models", exist_ok=True)

joblib.dump(
    model,
    "models/random_forest_model.pkl"
)


print("\nModel saved successfully.")
print("Location: models/random_forest_model.pkl")