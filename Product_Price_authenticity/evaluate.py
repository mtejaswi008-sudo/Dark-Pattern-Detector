
import pandas as pd
import joblib
from pathlib import Path
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    classification_report
)
from sklearn.model_selection import train_test_split

script_dir = Path(__file__).resolve().parent

# Load dataset
df = pd.read_csv(script_dir / "cleaned_data.csv")

X = df["text"].astype(str)
y = df["label"]

# Use the same split as training
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Load trained model
model = joblib.load(
    script_dir / "models" / "dark_pattern_model.pkl"
)

# Evaluate
predictions = model.predict(X_test)

print("MODEL EVALUATION")
print("----------------")
print("Accuracy:", accuracy_score(y_test, predictions))

print("\nClassification Report:")
print(classification_report(y_test, predictions))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))
