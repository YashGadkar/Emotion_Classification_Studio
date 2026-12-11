import { useState } from "react";
import PillButton from "./components/ui/PillButton";
import MarkerHighlight from "./components/ui/MarkerHighlight";
import HandwrittenAnnotation from "./components/ui/HandwrittenAnnotation";
import NameLabelSticker from "./components/ui/NameLabelSticker";
import StickerCluster, {
  SparkleSticker,
} from "./components/stickers/StickerCluster";
import ProjectInsights from "./components/ProjectInsights";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const SAMPLE_SENTENCES = [
  "i left with my bouquet of red and yellow tulips feeling slightly more optimistic",
  "i felt completely terrified when the lights suddenly went out",
  "im grabbing a minute to post i feel greedy and wrong",
  "i never imagined getting a surprise party from all my friends",
  "i am ever feeling nostalgic about the fireplace and warm cocoa",
  "i can go from feeling so hopeless to hopeful around someone who cares",
];

const SAMPLE_PILLS = [
  {
    label: "joyful",
    sentence:
      "i left with my bouquet of red and yellow tulips feeling slightly more optimistic",
  },
  {
    label: "anxious",
    sentence: "i felt completely terrified when the lights suddenly went out",
  },
  {
    label: "surprised",
    sentence: "i never imagined getting a surprise party from all my friends",
  },
];

const ALL_EMOTIONS = ["joy", "sadness", "anger", "fear", "love", "surprise"];

const VIBE_LABELS = {
  joy: "sunlit & bright",
  sadness: "quiet rain",
  anger: "uncapped heat",
  fear: "wide-eyed",
  love: "warm margin note",
  surprise: "plot twist",
};

export default function App() {
  const [text, setText] = useState("");
  const [sampleIndex, setSampleIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function analyzeText(inputText) {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setError("write a line in the notebook first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "could not analyze that line.");
      }

      setResult(data);
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError || /failed to fetch|network/i.test(err.message);
      setError(
        isNetworkError
          ? "the notebook inkwell is offline — start the FastAPI server at http://localhost:8000 and try again."
          : err.message || "could not analyze that line."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    analyzeText(text);
  }

  function handleTrySample() {
    const sample = SAMPLE_SENTENCES[sampleIndex % SAMPLE_SENTENCES.length];
    setSampleIndex((prev) => prev + 1);
    setText(sample);
    analyzeText(sample);
  }

  function handleSamplePill(sentence) {
    setText(sentence);
    analyzeText(sentence);
  }

  const sortedScores = result?.scores
    ? ALL_EMOTIONS.map((emotion) => [emotion, result.scores[emotion] ?? 0]).sort(
        (a, b) => b[1] - a[1]
      )
    : ALL_EMOTIONS.map((emotion) => [emotion, 0]);

  const confidenceLabel = result
    ? `${Math.round(result.confidence * 100)}%`
    : "—";

  const topVibeLabel = result
    ? VIBE_LABELS[result.emotion] || result.emotion
    : "waiting...";

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf9] text-[#171717]">
      {/* Minimal Header: 32px icon top-left (16px margin), PillButton top-right (16px margin), nothing in between */}
      <header className="w-full p-4 flex items-center justify-between">
        <a
          href="#"
          aria-label="emotion notebook home"
          className="inline-flex items-center justify-center w-8 h-8 text-[#171717] hover:opacity-80 transition-opacity"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Pointing hand / notebook mark in Charcoal */}
            <path
              d="M9 13V7.5C9 6.67 9.67 6 10.5 6C11.33 6 12 6.67 12 7.5V14"
              stroke="#171717"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M12 12.5V5.5C12 4.67 12.67 4 13.5 4C14.33 4 15 4.67 15 5.5V12.5"
              stroke="#171717"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M15 12V10.5C15 9.67 15.67 9 16.5 9C17.33 9 18 9.67 18 10.5V13.5"
              stroke="#171717"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M18 13.5V12C18 11.17 18.67 10.5 19.5 10.5C20.33 10.5 21 11.17 21 12V18.5C21 23.19 17.64 27 13.5 27C10.19 27 7.5 24.31 7.5 21V15.5C7.5 14.67 8.17 14 9 14C9.83 14 10.5 14.67 10.5 15.5"
              stroke="#171717"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M23 7L26.5 5.5M24 11H28"
              stroke="#171717"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </a>

        <PillButton onClick={handleTrySample} disabled={loading}>
          try sample
        </PillButton>
      </header>

      {/* Main Asymmetric Split */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 pt-6 pb-16 lg:pt-10 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Left Column: Asymmetric Hero + Input Card */}
          <section className="lg:col-span-7 flex flex-col items-start text-left">
            <h1 className="font-gelica font-semibold text-[#2b1a07] text-[56px] sm:text-[78px] lg:text-[104px] leading-[1.08] tracking-[-0.02em]">
              read the
              <br />
              room.
            </h1>

            <p className="mt-6 font-gelica text-[20px] sm:text-[22px] font-normal text-[#ff6f1e]">
              Dear diary,
            </p>

            <p className="mt-2 font-gelica text-[20px] font-normal leading-[1.5] text-[#2b1a07] max-w-[540px]">
              jot down a sentence from your day and see what your words{" "}
              <MarkerHighlight>actually!</MarkerHighlight> feel like underneath.
            </p>

            {/* Input Card */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 w-full bg-[#f7efe9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-8 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]"
            >
              <label
                htmlFor="journal-input"
                className="block font-geist text-[14px] font-medium text-[#171717]/75 mb-2"
              >
                your thought
              </label>

              <textarea
                id="journal-input"
                rows={4}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError("");
                }}
                placeholder="i felt completely terrified when the lights suddenly went out..."
                className="w-full bg-[#fdfbf9] text-[#171717] placeholder:text-[#171717]/40 border-[1.5px] border-solid border-[#171717] rounded-[8px] px-4 py-3 font-gelica text-[18px] leading-[1.5] focus:outline-2 focus:outline-offset-2 focus:outline-[#171717] resize-y"
              />

              {/* 3 clickable 20px-radius sample pill tags */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="font-geist text-[13px] text-[#171717]/65 mr-1">
                  quick vibes:
                </span>
                {SAMPLE_PILLS.map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSamplePill(pill.sentence)}
                    className="rounded-[20px] border border-solid border-[#171717] bg-[#fdfbf9] px-3.5 py-1 font-gelica text-[14px] text-[#171717] hover:-translate-y-[1px] transition-transform duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 bg-[#f7efe9] border-[1.5px] border-solid border-[#171717] rounded-[8px] px-4 py-3 text-[#171717]"
                >
                  <p className="font-gelica text-[16px] text-[#ce500a]">
                    {error}
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-col items-start">
                <div className="flex flex-wrap items-center gap-4">
                  <PillButton type="submit" disabled={loading}>
                    {loading ? "reading the ink..." : "check vibe!"}
                  </PillButton>
                  {loading && (
                    <span className="font-gelica text-[18px] text-[#ff6f1e] animate-pulse">
                      reading the ink...
                    </span>
                  )}
                </div>
                <p className="mt-2 font-gelica text-[16px] font-normal text-[#2b1a07]">
                  Instant NLP emotion analysis.
                </p>
              </div>
            </form>
          </section>

          {/* Right Column: Tilted NameLabelSticker, Stickers & Notebook-Ruled Probability Breakdown */}
          <aside className="lg:col-span-5 flex flex-col items-start lg:items-end pt-4 lg:pt-8 relative">
            <div className="w-full max-w-[420px] relative">
              {/* Handwritten annotation pointing to the tilted NameLabelSticker */}
              <div className="mb-1 ml-1">
                <HandwrittenAnnotation direction="down-right" rotation={-6}>
                  your parchi verdict
                </HandwrittenAnnotation>
              </div>

              {/* Surrounding StickerCluster illustrations */}
              <div className="absolute top-6 right-0 z-20 pointer-events-none">
                <StickerCluster
                  boltRotation={-12}
                  bearRotation={8}
                  sparkleRotation={-6}
                  heartRotation={11}
                />
              </div>

              {/* Tilted NameLabelSticker (6deg off-axis) */}
              <div className="relative z-10 mt-2 mb-8 ml-4 sm:ml-8 flex items-center gap-4">
                <div className="rotate-[6deg] transition-transform duration-200">
                  <NameLabelSticker
                    emotion={result ? result.emotion : "—"}
                    confidence={confidenceLabel}
                    topVibe={topVibeLabel}
                  />
                </div>
                <SparkleSticker
                  rotation={-10}
                  className="h-10 w-10 mt-10 pointer-events-none"
                />
              </div>

              {/* Notebook-Ruled Probability Breakdown (Charcoal strokes on Cream Paper) */}
              <div className="relative bg-[#fdfbf9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-7 sm:p-8 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]">
                {/* Notebook margin rule */}
                <div
                  aria-hidden="true"
                  className="absolute left-5 top-5 bottom-5 w-[1px] border-l border-[#171717]/20"
                />

                <div className="pl-4">
                  <p className="font-geist text-[13px] font-medium text-[#171717]/75 mb-4">
                    {result
                      ? "probability breakdown"
                      : "six-emotion notebook scale"}
                  </p>

                  <ul className="divide-y divide-[#171717]/20">
                    {sortedScores.map(([label, score]) => {
                      const pct = Math.round(score * 100);
                      const isTop = Boolean(result && label === result.emotion);
                      return (
                        <li key={label} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between font-gelica text-[16px] mb-1.5">
                            <span
                              className={
                                isTop
                                  ? "font-semibold text-[#2b1a07]"
                                  : "font-normal text-[#171717]"
                              }
                            >
                              {label}
                            </span>
                            <span className="font-geist text-[14px] text-[#171717]">
                              {result ? `${pct}%` : "—"}
                            </span>
                          </div>
                          <div className="h-[10px] w-full rounded-[20px] bg-[#fdfbf9] border border-[#171717] overflow-hidden">
                            <div
                              style={{
                                width: result ? `${Math.max(pct, 2)}%` : "0%",
                              }}
                              className="h-full bg-[#171717] transition-all duration-300"
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Project Info, Model Benchmarks & Important Graphs */}
      <ProjectInsights />

      {/* Footer Brand Band */}
      <footer className="w-full bg-[#ff6f1e] rounded-t-[56px] px-6 py-9 text-[#171717]">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="font-gelica text-[20px] font-medium lowercase">
            made with paper, ink &amp; nlp.
          </p>
          <p className="font-geist text-[14px] text-[#171717]/85">
            joy · sadness · anger · fear · love · surprise
          </p>
        </div>
      </footer>
    </div>
  );
}
