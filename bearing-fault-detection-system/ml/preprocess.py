import os
import pandas as pd


DATASET_PATH = "../dataset"

FOLDERS = {
    "Healthy": "Healthy",
    "Inner_Race": "Inner Race Fault",
    "Outer_Race": "Outer Race Fault",
    "Ball": "Ball Fault",
    "Cage": "Cage Fault"
}


all_data = []


for folder, label in FOLDERS.items():

    folder_path = os.path.join(DATASET_PATH, folder)

    if not os.path.exists(folder_path):
        print("Folder not found:", folder_path)
        continue

    print("\nProcessing folder:", folder)

    for file in os.listdir(folder_path):

        if not file.lower().endswith(".csv"):
            continue

        file_path = os.path.join(folder_path, file)

        try:

            df = pd.read_csv(file_path)

            # Add correct fault label from folder
            df["Fault_Type"] = label

            all_data.append(df)

            print("Processed:", file, "| Rows:", len(df))

        except Exception as e:

            print("Error:", file)
            print(e)


if len(all_data) == 0:

    print("\nNo CSV files found.")
    exit()


# Combine all CSV files
result = pd.concat(all_data, ignore_index=True)


# Features required for ML
features = [
    "Mean",
    "Std",
    "RMS",
    "Abs_Max",
    "Peak_to_Peak",
    "Kurtosis"
]


# Keep only required columns
result = result[
    [
        "Source_File",
        "Bearing_ID",
        "Fault_Type",
        "Health_Stage",
        "Risk_Level",
        "Window_ID",
        "Start_Index",
        "End_Index",
        "Mean",
        "Std",
        "RMS",
        "Abs_Max",
        "Peak_to_Peak",
        "Kurtosis"
    ]
]


# Create processed folder
os.makedirs("processed", exist_ok=True)


# Save combined dataset
output_path = "processed/features.csv"

result.to_csv(output_path, index=False)


print("\n==============================")
print("Processing completed.")
print("==============================")

print("Total samples:", len(result))

print("\nFault distribution:")
print(result["Fault_Type"].value_counts())

print("\nSaved to:")
print(output_path)