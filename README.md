# Emotion Notebook — Six-Class NLP Emotion Classifier

End-to-end emotion classification web application (`joy`, `sadness`, `anger`, `fear`, `love`, `surprise`) powered by a TF-IDF + `LinearSVC` model (`90.65%` test accuracy) served via FastAPI and a React + Vite + Tailwind CSS v4 frontend.

## Project Structure

- `emotion_classification_pipeline.ipynb` — Training, evaluation, and model export notebook
- `models/` — Exported `emotion_classifier.pkl`, `tfidf_vectorizer.pkl`, and `label_encoder.pkl`
- `backend/` — FastAPI inference service (`main.py`, `requirements.txt`)
- `frontend/` — React + Vite + Tailwind v4 UI (`src/App.jsx`, `src/components/`)

## Prerequisites

- Python 3.10+
- Node.js 18+ and npm

## 1. Run the FastAPI Backend

From the project root (`c:\NLP_PROJECT`):

```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify the API is running:

```bash
curl http://localhost:8000/health
```

## 2. Run the React + Vite Frontend

In a second terminal, from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL printed in the terminal (typically `http://localhost:5173`).
The frontend sends `POST` requests to `http://localhost:8000/predict` (override with `VITE_API_URL` if needed).
