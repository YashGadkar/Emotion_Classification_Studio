import HandwrittenAnnotation from "./ui/HandwrittenAnnotation";
import MarkerHighlight from "./ui/MarkerHighlight";

const MODEL_BENCHMARKS = [
  {
    name: "Word2Vec + Bi-LSTM",
    note: "Skip-gram 100d + Bi-LSTM(64)",
    accuracy: 91.25,
    macroF1: 87.27,
    weightedF1: 91.42,
    trainTime: "326.55s",
    isLive: false,
  },
  {
    name: "Linear SVC",
    note: "TF-IDF (1,2)-gram · balanced",
    accuracy: 90.65,
    macroF1: 86.77,
    weightedF1: 90.75,
    trainTime: "6.01s",
    isLive: true,
  },
  {
    name: "Logistic Regression",
    note: "TF-IDF (1,2)-gram · balanced",
    accuracy: 89.55,
    macroF1: 85.94,
    weightedF1: 89.84,
    trainTime: "8.16s",
    isLive: false,
  },
  {
    name: "Multinomial NB",
    note: "TF-IDF (1,2)-gram · baseline",
    accuracy: 76.65,
    macroF1: 57.27,
    weightedF1: 72.96,
    trainTime: "0.02s",
    isLive: false,
  },
];

const PER_CLASS_F1 = [
  { emotion: "sadness", support: 581, svc: 94.19, bilstm: 95.52 },
  { emotion: "joy", support: 695, svc: 93.07, bilstm: 93.21 },
  { emotion: "anger", support: 275, svc: 89.64, bilstm: 92.11 },
  { emotion: "fear", support: 224, svc: 87.36, bilstm: 85.78 },
  { emotion: "love", support: 159, svc: 81.18, bilstm: 82.32 },
  { emotion: "surprise", support: 66, svc: 75.18, bilstm: 74.67 },
];

const TRAIN_DISTRIBUTION = [
  { emotion: "joy", count: 5362 },
  { emotion: "sadness", count: 4666 },
  { emotion: "anger", count: 2159 },
  { emotion: "fear", count: 1937 },
  { emotion: "love", count: 1304 },
  { emotion: "surprise", count: 572 },
];

const BILSTM_EPOCHS = [
  { epoch: 1, trainAcc: 0.4467, valAcc: 0.5537, trainLoss: 1.436, valLoss: 1.1465 },
  { epoch: 2, trainAcc: 0.6722, valAcc: 0.8254, trainLoss: 0.8942, valLoss: 0.5321 },
  { epoch: 3, trainAcc: 0.8665, valAcc: 0.9, trainLoss: 0.3883, valLoss: 0.285 },
  { epoch: 4, trainAcc: 0.9249, valAcc: 0.9008, trainLoss: 0.2168, valLoss: 0.2562 },
  { epoch: 5, trainAcc: 0.947, valAcc: 0.9142, trainLoss: 0.1502, valLoss: 0.231 },
  { epoch: 6, trainAcc: 0.9609, valAcc: 0.9154, trainLoss: 0.1122, valLoss: 0.2335 },
  { epoch: 7, trainAcc: 0.9633, valAcc: 0.9162, trainLoss: 0.0956, valLoss: 0.2449 },
  { epoch: 8, trainAcc: 0.9755, valAcc: 0.9158, trainLoss: 0.0675, valLoss: 0.2459 },
  { epoch: 9, trainAcc: 0.9771, valAcc: 0.9175, trainLoss: 0.0628, valLoss: 0.251 },
];

function BiLstmLearningChart() {
  const width = 460;
  const height = 220;
  const pad = { top: 20, right: 20, bottom: 34, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xFor = (epoch) => pad.left + ((epoch - 1) / 8) * plotW;
  const yForAcc = (val) => pad.top + (1 - (val - 0.4) / 0.6) * plotH;

  const trainPath = BILSTM_EPOCHS.map(
    (d, i) => `${i === 0 ? "M" : "L"} ${xFor(d.epoch).toFixed(1)} ${yForAcc(d.trainAcc).toFixed(1)}`
  ).join(" ");

  const valPath = BILSTM_EPOCHS.map(
    (d, i) => `${i === 0 ? "M" : "L"} ${xFor(d.epoch).toFixed(1)} ${yForAcc(d.valAcc).toFixed(1)}`
  ).join(" ");

  const bestX = xFor(5);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto overflow-visible"
      role="img"
      aria-label="Word2Vec plus Bi-LSTM training and validation accuracy across 9 epochs"
    >
      {/* Horizontal grid rules */}
      {[0.4, 0.6, 0.8, 1.0].map((tick) => {
        const y = yForAcc(tick);
        return (
          <g key={tick}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke="#171717"
              strokeOpacity="0.14"
              strokeDasharray="3 3"
            />
            <text
              x={pad.left - 8}
              y={y + 4}
              textAnchor="end"
              className="fill-[#171717]/70 text-[11px]"
              style={{ fontFamily: "var(--font-geist)" }}
            >
              {Math.round(tick * 100)}%
            </text>
          </g>
        );
      })}

      {/* Best epoch 5 marker */}
      <line
        x1={bestX}
        y1={pad.top}
        x2={bestX}
        y2={height - pad.bottom}
        stroke="#ff6f1e"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <text
        x={bestX + 5}
        y={pad.top + 11}
        className="fill-[#ce500a] text-[10px]"
        style={{ fontFamily: "var(--font-geist)" }}
      >
        best weights (ep 5)
      </text>

      {/* Axes */}
      <line
        x1={pad.left}
        y1={height - pad.bottom}
        x2={width - pad.right}
        y2={height - pad.bottom}
        stroke="#171717"
        strokeWidth="1.5"
      />
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={height - pad.bottom}
        stroke="#171717"
        strokeWidth="1.5"
      />

      {/* Epoch ticks */}
      {BILSTM_EPOCHS.map((d) => (
        <text
          key={d.epoch}
          x={xFor(d.epoch)}
          y={height - pad.bottom + 16}
          textAnchor="middle"
          className="fill-[#171717]/70 text-[11px]"
          style={{ fontFamily: "var(--font-geist)" }}
        >
          {d.epoch}
        </text>
      ))}

      {/* Curves */}
      <path
        d={trainPath}
        fill="none"
        stroke="#171717"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={valPath}
        fill="none"
        stroke="#ff6f1e"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Points */}
      {BILSTM_EPOCHS.map((d) => (
        <g key={d.epoch}>
          <circle
            cx={xFor(d.epoch)}
            cy={yForAcc(d.trainAcc)}
            r="3"
            fill="#fdfbf9"
            stroke="#171717"
            strokeWidth="1.75"
          />
          <circle
            cx={xFor(d.epoch)}
            cy={yForAcc(d.valAcc)}
            r="3"
            fill="#ff6f1e"
            stroke="#171717"
            strokeWidth="1.25"
          />
        </g>
      ))}
    </svg>
  );
}

export default function ProjectInsights() {
  const maxTrainCount = 5362;

  return (
    <section
      aria-labelledby="project-insights-heading"
      className="w-full max-w-[1200px] mx-auto px-6 pb-20 pt-4"
    >
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="font-gelica text-[20px] text-[#ff6f1e] mb-1">
            the lab notes
          </p>
          <h2
            id="project-insights-heading"
            className="font-gelica font-semibold text-[#2b1a07] text-[36px] sm:text-[46px] leading-[1.2]"
          >
            inside the notebook.
          </h2>
          <p className="mt-3 font-gelica text-[18px] sm:text-[20px] text-[#2b1a07] max-w-[660px] leading-[1.5]">
            trained on{" "}
            <MarkerHighlight>15,999</MarkerHighlight> deduplicated diary lines
            with negation-aware preprocessing and evaluated on a strict{" "}
            <span className="font-medium">2,000-line</span> holdout test set.
          </p>
        </div>

        <HandwrittenAnnotation direction="down-left" rotation={4}>
          4 models benchmarked
        </HandwrittenAnnotation>
      </div>

      {/* Pipeline Quick Facts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#f7efe9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-5 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]">
          <p className="font-geist text-[12px] text-[#171717]/70">
            negation-aware cleaning
          </p>
          <p className="mt-1 font-gelica text-[20px] font-medium text-[#2b1a07]">
            29 negations kept
          </p>
          <p className="mt-1 font-geist text-[13px] text-[#171717]/80">
            preserves not, never, didnt, cant &amp; bigrams in TF-IDF (10,000 features)
          </p>
        </div>

        <div className="bg-[#f7efe9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-5 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]">
          <p className="font-geist text-[12px] text-[#171717]/70">
            live api classifier
          </p>
          <p className="mt-1 font-gelica text-[20px] font-medium text-[#2b1a07]">
            Linear SVC · 90.65%
          </p>
          <p className="mt-1 font-geist text-[13px] text-[#171717]/80">
            0.8677 macro F1 · 0.9075 weighted F1 · 6.01s train time
          </p>
        </div>

        <div className="bg-[#f7efe9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-5 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]">
          <p className="font-geist text-[12px] text-[#171717]/70">
            deep learning peak
          </p>
          <p className="mt-1 font-gelica text-[20px] font-medium text-[#2b1a07]">
            Word2Vec + Bi-LSTM · 91.25%
          </p>
          <p className="mt-1 font-geist text-[13px] text-[#171717]/80">
            0.8727 macro F1 · 1,477,526 params · MAX_LEN 52
          </p>
        </div>
      </div>

      {/* Benchmark Comparison Card */}
      <div className="bg-[#fdfbf9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-6 sm:p-8 shadow-[0px_2px_20px_rgba(0,0,0,0.06)] mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="font-gelica text-[24px] font-medium text-[#2b1a07]">
              model accuracy &amp; f1 comparison
            </h3>
            <p className="font-geist text-[13px] text-[#171717]/70">
              holdout evaluation on test.txt (2,000 samples across 6 classes)
            </p>
          </div>
          <div className="flex items-center gap-4 font-geist text-[12px] text-[#171717]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded-[2px] bg-[#171717]" />
              test accuracy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded-[2px] bg-[#ff6f1e]" />
              macro f1
            </span>
          </div>
        </div>

        <div className="divide-y divide-[#171717]/15">
          {MODEL_BENCHMARKS.map((m) => (
            <div
              key={m.name}
              className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-gelica text-[18px] font-medium text-[#2b1a07]">
                    {m.name}
                  </span>
                  {m.isLive && (
                    <span className="rounded-[20px] border border-[#171717] bg-[#f7efe9] px-2.5 py-0.5 font-geist text-[11px] font-medium text-[#ff6f1e]">
                      live api
                    </span>
                  )}
                </div>
                <p className="font-geist text-[12px] text-[#171717]/65">
                  {m.note} · {m.trainTime}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-2">
                <div className="h-[10px] w-full rounded-[20px] bg-[#fdfbf9] border border-[#171717] overflow-hidden">
                  <div
                    style={{ width: `${m.accuracy}%` }}
                    className="h-full bg-[#171717]"
                  />
                </div>
                <div className="h-[8px] w-full rounded-[20px] bg-[#fdfbf9] border border-[#171717]/70 overflow-hidden">
                  <div
                    style={{ width: `${m.macroF1}%` }}
                    className="h-full bg-[#ff6f1e]"
                  />
                </div>
              </div>

              <div className="lg:col-span-3 flex lg:justify-end gap-5 font-geist text-[13px]">
                <div>
                  <span className="block text-[#171717]/60 text-[11px]">
                    accuracy
                  </span>
                  <span className="font-medium text-[#171717]">
                    {m.accuracy.toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[#171717]/60 text-[11px]">
                    macro f1
                  </span>
                  <span className="font-medium text-[#ce500a]">
                    {m.macroF1.toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[#171717]/60 text-[11px]">
                    weighted f1
                  </span>
                  <span className="font-medium text-[#171717]">
                    {m.weightedF1.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Important Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Graph 1: Per-Class F1 Score */}
        <div className="bg-[#fdfbf9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-6 sm:p-8 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="font-gelica text-[22px] font-medium text-[#2b1a07]">
                per-class f1 score
              </h3>
              <p className="font-geist text-[12px] text-[#171717]/70">
                Linear SVC vs. Word2Vec + Bi-LSTM on test.txt
              </p>
            </div>
            <div className="flex items-center gap-3 font-geist text-[11px]">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 bg-[#171717] rounded-[2px]" />
                Linear SVC
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 bg-[#ff6f1e] rounded-[2px]" />
                Bi-LSTM
              </span>
            </div>
          </div>

          <div className="space-y-3.5">
            {PER_CLASS_F1.map((row) => (
              <div key={row.emotion}>
                <div className="flex items-center justify-between font-geist text-[13px] mb-1">
                  <span className="font-medium text-[#2b1a07]">
                    {row.emotion}{" "}
                    <span className="text-[#171717]/50 font-normal">
                      (n={row.support})
                    </span>
                  </span>
                  <span className="text-[#171717]/80">
                    {row.svc.toFixed(1)}% /{" "}
                    <span className="text-[#ce500a] font-medium">
                      {row.bilstm.toFixed(1)}%
                    </span>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-[7px] w-full rounded-[20px] bg-[#f7efe9] border border-[#171717]/60 overflow-hidden">
                    <div
                      style={{ width: `${row.svc}%` }}
                      className="h-full bg-[#171717]"
                    />
                  </div>
                  <div className="h-[7px] w-full rounded-[20px] bg-[#f7efe9] border border-[#171717]/60 overflow-hidden">
                    <div
                      style={{ width: `${row.bilstm}%` }}
                      className="h-full bg-[#ff6f1e]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Graph 2: Bi-LSTM Training vs Validation Accuracy */}
        <div className="bg-[#fdfbf9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-6 sm:p-8 shadow-[0px_2px_20px_rgba(0,0,0,0.06)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-gelica text-[22px] font-medium text-[#2b1a07]">
                  bi-lstm learning curve
                </h3>
                <p className="font-geist text-[12px] text-[#171717]/70">
                  85% / 15% stratified split · early stopping at epoch 9
                </p>
              </div>
              <div className="flex items-center gap-3 font-geist text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3 h-[2px] bg-[#171717]" />
                  train acc
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3 h-[2px] bg-[#ff6f1e]" />
                  val acc
                </span>
              </div>
            </div>

            <BiLstmLearningChart />
          </div>

          <p className="mt-3 font-geist text-[12px] text-[#171717]/70">
            validation loss bottomed at <span className="font-medium">0.2310</span>{" "}
            on epoch 5 (<span className="font-medium">91.42%</span> val acc)
            before restoring best weights.
          </p>
        </div>
      </div>

      {/* Graph 3: Training Dataset Class Distribution */}
      <div className="bg-[#f7efe9] border-[1.5px] border-solid border-[#171717] rounded-[12px] p-6 sm:p-8 shadow-[0px_2px_20px_rgba(0,0,0,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="font-gelica text-[22px] font-medium text-[#2b1a07]">
              training corpus distribution (train.txt)
            </h3>
            <p className="font-geist text-[12px] text-[#171717]/70">
              16,000 raw lines across 6 classes — class imbalance motivated
              balanced class weights &amp; macro F1
            </p>
          </div>
          <span className="font-geist text-[12px] text-[#ce500a] font-medium">
            9.4× ratio (joy vs. surprise)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TRAIN_DISTRIBUTION.map((item) => {
            const pct = ((item.count / 16000) * 100).toFixed(1);
            const widthPct = (item.count / maxTrainCount) * 100;
            return (
              <div
                key={item.emotion}
                className="bg-[#fdfbf9] border border-[#171717] rounded-[8px] px-4 py-3"
              >
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="font-gelica text-[18px] font-medium text-[#2b1a07]">
                    {item.emotion}
                  </span>
                  <span className="font-geist text-[12px] text-[#171717]/80">
                    {item.count.toLocaleString()} ({pct}%)
                  </span>
                </div>
                <div className="h-[8px] w-full rounded-[20px] bg-[#fdfbf9] border border-[#171717] overflow-hidden">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className="h-full bg-[#171717]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
