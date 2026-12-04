
import sys
import json
import joblib
from pathlib import Path

script_dir = Path(__file__).resolve().parent

model_path = script_dir / "models" / "dark_pattern_model.pkl"

try:
    # Read text sent by the JavaScript backend
    data = json.load(sys.stdin)
    text = data.get("text", "").strip()

    if not text:
        raise ValueError("Text cannot be empty")

    # Load trained model
    model = joblib.load(model_path)

    # Make prediction
    prediction = int(model.predict([text])[0])
    probabilities = model.predict_proba([text])[0]

    result = {
        "prediction": prediction,
        "result": (
            "Dark Pattern Detected"
            if prediction == 1
            else "No Dark Pattern Detected"
        ),
        "confidence": round(float(max(probabilities)) * 100, 2)
    }

    print(json.dumps(result))

except Exception as error:
    print(json.dumps({"error": str(error)}))
    sys.exit(1)
