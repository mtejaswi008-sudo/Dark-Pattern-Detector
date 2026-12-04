
import joblib
from pathlib import Path

script_dir = Path(__file__).resolve().parent

model_file = script_dir / "models" / "dark_pattern_model.pkl"

model = joblib.load(model_file)

print("Dark Pattern Detector")
print("---------------------")

while True:
    text = input("\nEnter website text (or type 'exit'): ")

    if text.lower() == "exit":
        break

    prediction = model.predict([text])[0]
    probabilities = model.predict_proba([text])[0]

    confidence = max(probabilities) * 100

    if prediction == 1:
        print("Result: Dark Pattern Detected!")
    else:
        print("Result: No Dark Pattern Detected.")

    print(f"Model confidence: {confidence:.2f}%")
