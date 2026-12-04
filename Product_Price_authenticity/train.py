
import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, classification_report

# Locate cleaned dataset
script_dir = Path(__file__).resolve().parent
data_file = script_dir / "cleaned_data.csv"

# Load data
df = pd.read_csv(data_file)

X = df["text"].astype(str)
y = df["label"]

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Build model
model = Pipeline([
    ("tfidf", TfidfVectorizer(
        lowercase=True,
        stop_words="english",
        ngram_range=(1, 2)
    )),
    ("classifier", LogisticRegression(
        max_iter=1000,
        class_weight="balanced"
    ))
])

# Train model
model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)

print("Accuracy:", accuracy_score(y_test, predictions))
print("\nClassification Report:")
print(classification_report(y_test, predictions))

# Save model
model_dir = script_dir / "models"
model_dir.mkdir(exist_ok=True)

model_file = model_dir / "dark_pattern_model.pkl"
joblib.dump(model, model_file)

print("\nModel saved successfully!")
print("Location:", model_file)
