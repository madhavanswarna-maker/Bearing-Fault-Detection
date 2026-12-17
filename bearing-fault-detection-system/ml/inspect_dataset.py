import os
import pandas as pd

DATASET_PATH = "../dataset"

for root, dirs, files in os.walk(DATASET_PATH):

    for file in files:

        if file.lower().endswith(".csv"):

            file_path = os.path.join(root, file)

            try:
                df = pd.read_csv(file_path)

                print("\n-----------------------------")
                print("File:", file)
                print("Folder:", os.path.basename(root))
                print("Rows:", len(df))
                print("Columns:", list(df.columns))
                print("Data Types:")
                print(df.dtypes)

                print("First 5 rows:")
                print(df.head())

            except Exception as e:
                print("Error reading:", file)
                print(e)