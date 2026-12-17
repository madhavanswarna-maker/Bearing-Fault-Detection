import pandas as pd
import joblib


# Load trained model
MODEL_PATH = "models/random_forest_model.pkl"

model = joblib.load(MODEL_PATH)


# Feature names must exactly match training
FEATURES = [
    "Mean",
    "Std",
    "RMS",
    "Abs_Max",
    "Peak_to_Peak",
    "Kurtosis"
]


print("Bearing Fault Prediction")
print("------------------------")


mean_value = float(input("Enter Mean: "))
std_value = float(input("Enter Standard Deviation: "))
rms_value = float(input("Enter RMS: "))
abs_max_value = float(input("Enter Absolute Maximum: "))
peak_to_peak = float(input("Enter Peak-to-Peak: "))
kurtosis_value = float(input("Enter Kurtosis: "))


# Create input dataframe
input_data = pd.DataFrame(
    [[
        mean_value,
        std_value,
        rms_value,
        abs_max_value,
        peak_to_peak,
        kurtosis_value
    ]],
    columns=FEATURES
)


# Prediction
prediction = model.predict(input_data)


print("\nPrediction Result")
print("-----------------")
print("Predicted Bearing Condition:", prediction[0])
# Risk level and maintenance recommendation

condition = prediction[0]


if condition == "Healthy":

    risk_level = "LOW"

    recommendation = (
        "Bearing condition is healthy. "
        "Continue normal operation and perform regular monitoring."
    )


elif condition == "Ball Fault":

    risk_level = "HIGH"

    recommendation = (
        "Ball fault detected. "
        "Inspect the bearing and perform maintenance as soon as possible."
    )


elif condition == "Inner Race Fault":

    risk_level = "HIGH"

    recommendation = (
        "Inner race fault detected. "
        "Inspect the bearing and schedule immediate maintenance."
    )


elif condition == "Outer Race Fault":

    risk_level = "HIGH"

    recommendation = (
        "Outer race fault detected. "
        "Inspect the bearing and perform maintenance as soon as possible."
    )


elif condition == "Cage Fault":

    risk_level = "HIGH"

    recommendation = (
        "Cage fault detected. "
        "Stop or reduce operation if required and inspect the bearing immediately."
    )


else:

    risk_level = "UNKNOWN"

    recommendation = "Further inspection is required."


print("Risk Level:", risk_level)
print("Maintenance Recommendation:", recommendation)