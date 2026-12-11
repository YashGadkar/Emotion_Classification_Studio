from contextlib import asynccontextmanager
from pathlib import Path
import re

import joblib
import nltk
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from nltk.corpus import stopwords
from pydantic import BaseModel
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"

NEGATION_WORDS = {
    "not", "no", "never", "neither", "nor",
    "didn't", "wasn't", "isn't",
    "didnt", "wasnt", "isnt",
    "don't", "dont", "won't", "wont",
    "can't", "cant", "couldn't", "couldnt",
    "shouldn't", "shouldnt", "wouldn't", "wouldnt",
    "aren't", "arent", "weren't", "werent",
    "haven't", "havent", "hasn't", "hasnt", "hadn't", "hadnt",
}


def _load_stopwords() -> set[str]:
    """Load English stopwords, preserving negation modifiers."""
    try:
        base_stopwords = set(stopwords.words("english"))
    except LookupError:
        try:
            nltk.download("stopwords", quiet=True)
            base_stopwords = set(stopwords.words("english"))
        except Exception:
            base_stopwords = set(ENGLISH_STOP_WORDS)
    return base_stopwords - NEGATION_WORDS


def preprocess_text(text: str, custom_stopwords: set[str]) -> str:
    """Lowercase, strip non-alphabetic noise, and filter non-negation stopwords."""
    cleaned = str(text).lower()
    cleaned = re.sub(r"[^a-z'\s]", " ", cleaned)
    tokens = [
        tok
        for tok in cleaned.split()
        if (tok not in custom_stopwords and len(tok) > 1) or tok in NEGATION_WORDS
    ]
    return " ".join(tokens)


def _compute_probabilities(clf, x_vec) -> np.ndarray:
    """Return normalized class probabilities (softmax over decision scores for LinearSVC)."""
    if hasattr(clf, "predict_proba"):
        return clf.predict_proba(x_vec)[0]
    scores = clf.decision_function(x_vec)[0]
    exp_scores = np.exp(scores - np.max(scores))
    return exp_scores / exp_scores.sum()


artifacts: dict = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load trained model artifacts and stopwords once at startup."""
    artifacts["model"] = joblib.load(MODELS_DIR / "emotion_classifier.pkl")
    artifacts["vectorizer"] = joblib.load(MODELS_DIR / "tfidf_vectorizer.pkl")
    artifacts["label_encoder"] = joblib.load(MODELS_DIR / "label_encoder.pkl")
    artifacts["stopwords"] = _load_stopwords()
    yield
    artifacts.clear()


app = FastAPI(title="Emotion Classification API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    text: str


class PredictResponse(BaseModel):
    emotion: str
    confidence: float
    scores: dict[str, float]


@app.get("/health")
def health():
    """Return service health and loaded model status."""
    model = artifacts.get("model")
    encoder = artifacts.get("label_encoder")
    if model is None or encoder is None:
        raise HTTPException(status_code=503, detail="Model artifacts not loaded.")
    return {
        "status": "ok",
        "model_loaded": True,
        "model_type": type(model).__name__,
        "classes": list(encoder.classes_),
    }


@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest):
    """Predict emotion label and per-class confidence scores for input text."""
    if not payload.text or not payload.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Input 'text' must be a non-empty, non-whitespace string.",
        )

    model = artifacts.get("model")
    vectorizer = artifacts.get("vectorizer")
    encoder = artifacts.get("label_encoder")
    custom_stopwords = artifacts.get("stopwords")
    if any(v is None for v in (model, vectorizer, encoder, custom_stopwords)):
        raise HTTPException(status_code=503, detail="Model artifacts not loaded.")

    cleaned = preprocess_text(payload.text, custom_stopwords)
    x_vec = vectorizer.transform([cleaned])
    probs = _compute_probabilities(model, x_vec)

    class_names = list(encoder.classes_)
    top_idx = int(np.argmax(probs))
    scores = {label: round(float(prob), 4) for label, prob in zip(class_names, probs)}

    return PredictResponse(
        emotion=class_names[top_idx],
        confidence=round(float(probs[top_idx]), 4),
        scores=scores,
    )
