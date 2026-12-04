
import streamlit as st
import joblib
from pathlib import Path

script_dir = Path(__file__).resolve().parent
model_path = script_dir / "models" / "dark_pattern_model.pkl"

model = joblib.load(model_path)

st.set_page_config(
    page_title="Dark Pattern Detector",
    page_icon="🔍",
    layout="centered"
)

st.title("🔍 Dark Pattern Detector")
st.write("Identify potentially manipulative website text using Machine Learning.")

user_text = st.text_area(
    "Enter website text:",
    placeholder="Paste website text here..."
)

if st.button("Detect Dark Pattern"):
    if user_text.strip():
        prediction = model.predict([user_text])[0]
        probabilities = model.predict_proba([user_text])[0]
        confidence = max(probabilities) * 100

        if prediction == 1:
            st.error("⚠️ Dark Pattern Detected!")
        else:
            st.success("✅ No Dark Pattern Detected.")

        st.write(f"Model confidence: {confidence:.2f}%")
    else:
        st.warning("Please enter some website text.")
