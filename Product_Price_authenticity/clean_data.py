
import pandas as pd
from pathlib import Path

# Locate project folders
script_dir = Path(__file__).resolve().parent
project_dir = script_dir.parent

# Read the original dataset
input_file = project_dir / "Dataset" / "dataset.tsv"

df = pd.read_csv(input_file, sep="\t")

# Clean column names
df.columns = df.columns.str.strip()

# Keep the required columns
df = df[["page_id", "text", "label", "Pattern Category"]]

# Remove empty text and labels
df = df.dropna(subset=["text", "label"])

# Clean text
df["text"] = df["text"].astype(str).str.strip()

# Convert labels to numbers
df["label"] = pd.to_numeric(df["label"], errors="coerce")
df = df.dropna(subset=["label"])
df["label"] = df["label"].astype(int)

# Remove duplicate text entries
df = df.drop_duplicates(subset=["text"])

# Save cleaned dataset
output_file = script_dir / "cleaned_data.csv"
df.to_csv(output_file, index=False)

print("Data cleaning completed!")
print("Total records:", len(df))
print("Label distribution:")
print(df["label"].value_counts())
print("Saved to:", output_file)
