# Emotion Notebook

## 1. Project Overview & Objective

**Emotion Notebook** (also referred to as **Emotion Classification Studio**) is an end-to-end Natural Language Processing (NLP) web application designed to classify short, free-form English text into six distinct emotional categories: **joy**, **sadness**, **anger**, **fear**, **love**, and **surprise**. The project bridges reproducible machine learning experimentation in a Jupyter notebook with a production-style FastAPI inference backend and a tactile, editorial React + Vite + Tailwind CSS v4 web interface.

Rather than treating emotion detection as a black-box single-label prediction, the system surfaces both the top predicted emotion and a full six-class probability distribution. This allows users to inspect how closely competing emotions—such as joy and love, or fear and surprise—score on ambiguous or nuanced sentences, while also presenting the underlying model benchmarks, per-class F1 scores, training curves, and corpus statistics directly inside the application.

---

## 2. Dataset & Integrity Verification

The modeling pipeline in `emotion_classification_pipeline.ipynb` is built on two semicolon-delimited text files: `train.txt` (16,000 raw samples) and `test.txt` (2,000 holdout samples). Each line follows the format `text;emotion`.

Before any feature extraction or modeling takes place, the notebook enforces strict data hygiene and leakage prevention:

* **Schema & Null Checks:** Both splits are loaded with explicit `["text", "emotion"]` column names, and any rows with missing values or empty/whitespace-only text are filtered out. Neither split contains null or empty entries.
* **Deduplication:** Exact duplicate rows in the training split are identified and removed (1 exact duplicate dropped, leaving 15,999 deduplicated training rows), while the 2,000-row holdout test set remains untouched.
* **Class Imbalance Analysis:** Exploratory Data Analysis (EDA) is conducted exclusively on the training set. The raw training corpus exhibits a notable class imbalance—**joy** (5,362 samples, 33.5%), **sadness** (4,666, 29.2%), **anger** (2,159, 13.5%), **fear** (1,937, 12.1%), **love** (1,304, 8.2%), and **surprise** (572, 3.6%)—a roughly $9.4\times$ ratio between the most and least frequent classes. This imbalance directly motivates using `class_weight="balanced"` in linear classifiers and ranking models by Macro F1 alongside overall accuracy.
* **Sequence Length Calibration:** Sentence lengths in the training set average 19.17 words (median 17, max 66). The 99th percentile length (52 words) is selected as `MAX_LEN` for sequence padding in the deep learning pipeline.

---

## 3. Negation-Aware Preprocessing & Feature Engineering

Standard stopword removal often strips negation words such as `not`, `no`, `never`, or `didn't`, which can invert the emotional polarity of a sentence (for example, turning `"not happy"` into `"happy"`). To prevent this, the `preprocess_text` pipeline:

1. Lowercases all text and replaces non-alphabetic characters (outside `[a-z'\s]`) with spaces.
2. Loads NLTK's English stopword list and explicitly subtracts a curated set of **29 negation modifiers**—covering both standard forms (`not`, `no`, `never`, `neither`, `nor`, `didn't`, `wasn't`, `isn't`, `don't`, `won't`, `can't`, `couldn't`, `shouldn't`, `wouldn't`, `aren't`, `weren't`, `haven't`, `hasn't`, `hadn't`) and apostrophe-stripped variants present in the corpus (`didnt`, `wasnt`, `isnt`, `dont`, `wont`, `cant`, `couldnt`, `shouldnt`, `wouldnt`, `arent`, `werent`, `havent`, `hasnt`, `hadnt`).
3. Retains tokens that are either longer than one character and not in the filtered stopword set, or explicitly in the negation set.
4. Encodes the six string labels into integer IDs (`0: anger`, `1: fear`, `2: joy`, `3: love`, `4: sadness`, `5: surprise`) using `LabelEncoder` fit solely on the training split.

Two parallel feature representations are then constructed:

* **Phase 1 — Classical ML (TF-IDF):** A `TfidfVectorizer` configured with `ngram_range=(1, 2)` and `max_features=10000` is fit on the cleaned training text, capturing both unigrams and negation-preserving bigrams (such as `"not happy"`), producing a `(15999, 10000)` sparse training matrix and a `(2000, 10000)` test matrix.
* **Phase 2A — Deep Learning (Skip-gram Word2Vec):** Using an internal stratified 85% / 15% split of the training data (13,599 train / 2,400 validation), a `Word2Vec` model (`sg=1`, `vector_size=100`, `window=5`, `min_count=2`, `epochs=15`, `seed=42`) is trained from scratch on the training tokens, yielding 6,544 word vectors. A Keras `Tokenizer(oov_token="<OOV>")` maps texts to integer sequences padded/truncated post-sequence to `MAX_LEN=52`, initialized with a `(13844, 100)` embedding matrix (47.27% Word2Vec vocabulary coverage).

---

## 4. Model Architectures & Holdout Evaluation

Four models are trained and benchmarked against the 2,000-sample holdout `test.txt` using fixed random seed `42`:

| Model | Test Accuracy | Macro F1 | Weighted F1 | Train Time |
| :--- | :--- | :--- | :--- | :--- |
| **Word2Vec + Bi-LSTM** | 91.25% (`0.9125`) | `0.8727` | `0.9142` | `326.55s` |
| **Linear SVC (Live API)** | 90.65% (`0.9065`) | `0.8677` | `0.9075` | `6.01s` |
| **Logistic Regression** | 89.55% (`0.8955`) | `0.8594` | `0.8984` | `8.16s` |
| **Multinomial NB** | 76.65% (`0.7665`) | `0.5727` | `0.7296` | `0.02s` |

* **Classical ML Models:** `MultinomialNB` serves as a fast baseline (`0.017s`), but struggles with minority classes (`love` F1 `0.2995`, `surprise` F1 `0.1143`). Adding `class_weight="balanced"` in `LogisticRegression` (`max_iter=1000`) and `LinearSVC` (`max_iter=2000`) dramatically boosts minority-class recall and Macro F1. `LinearSVC` emerges as the strongest classical model (90.65% accuracy, `0.8677` Macro F1), training in just `6.005s`.
* **Deep Learning Model (Word2Vec + Bi-LSTM):** A Keras `Sequential` network (1,477,526 trainable parameters) stacks a fine-tunable `Embedding(13844, 100)` layer, `SpatialDropout1D(0.3)`, `Bidirectional(LSTM(64))` (128-dimensional output), `Dense(64, activation="relu")`, `Dropout(0.3)`, and `Dense(6, activation="softmax")`. Compiled with `adam` and `sparse_categorical_crossentropy`, it trains with `EarlyStopping(patience=4, restore_best_weights=True)` and `ReduceLROnPlateau(factor=0.5, patience=2)`. Training halts at Epoch 9 and restores Epoch 5 weights (`0.2310` validation loss, 91.42% validation accuracy), achieving 91.25% test accuracy and correcting 70 test cases where `LinearSVC` misclassified.

---

## 5. Model Persistence & FastAPI Backend

In Step 11 of `emotion_classification_pipeline.ipynb`, the best classical ML model (`LinearSVC`), fitted `TfidfVectorizer`, and `LabelEncoder` are serialized via `joblib` into `models/` as `emotion_classifier.pkl`, `tfidf_vectorizer.pkl`, and `label_encoder.pkl`. `LinearSVC` is selected for the live web service because it delivers near-Bi-LSTM accuracy (90.65% vs. 91.25%) with lightweight scikit-learn dependencies and sub-millisecond inference latency.

The backend in `main.py` (with dependencies listed in `requirements.txt`) is a FastAPI service configured with:

* **Lifespan Artifact Loading:** Loads all three `.pkl` artifacts and negation-aware stopwords once at startup.
* **CORS Middleware:** Allows cross-origin requests from all origins (`*`) for local frontend development.
* **`GET /health`:** Reports service readiness, model class (`LinearSVC`), and the six supported emotion labels.
* **`POST /predict`:** Accepts `{"text": "..."}`, rejects empty or whitespace-only inputs with HTTP `400`, applies the identical `preprocess_text` transformation, computes numerically stable softmax probabilities over `LinearSVC.decision_function`, and returns `{"emotion", "confidence", "scores"}`.

---

## 6. Frontend Architecture & Tactile Notebook Design

The client application in `frontend/` is built with **React 19**, **Vite 6**, and **Tailwind CSS v4** (`package.json`, `index.css`). Its visual language follows a warm, schoolyard-notebook aesthetic:

* **Color & Surface System:** Cream Paper (`#fdfbf9`) serves as the primary canvas, Dew Drop (`#f7efe9`) tints secondary cards and notices, Charcoal (`#171717`) and Cocoa Ink (`#2b1a07`) define all borders and typography, and Marker Orange (`#ff6f1e`) acts as the sole chromatic UI accent—appearing in handwritten annotations, marker underlines, and the rounded 56px-cap footer brand band.
* **Typography:** Pairs Google Fonts **Fraunces** (weights 400, 500, 600) for expressive lowercase display headlines and notebook copy with **Geist** (weights 400, 500) for compact metadata and UI labels.
* **Modular Components:**
  * `PillButton.jsx`: 20px-radius cream-filled buttons with 1.5px Charcoal borders and whisper-light elevation.
  * `MarkerHighlight.jsx` & `HandwrittenAnnotation.jsx`: Inline Marker Orange SVG wobble underlines and curved Charcoal pointer arrows.
  * `NameLabelSticker.jsx`: Tilted $6^\circ$ school-notebook name tag displaying the live predicted emotion, confidence, and top vibe.
  * `StickerCluster.jsx`: Hand-rotated ($5^\circ\text{--}15^\circ$) flat SVG stickers (lightning bolt, bear, sparkle, heart with eyes) used purely as decorative punctuation.
  * `ProjectInsights.jsx`: Renders the model benchmark comparison, per-class F1 chart, Bi-LSTM Epochs 1–9 learning curve SVG, and `train.txt` class distribution chart directly on the page.
