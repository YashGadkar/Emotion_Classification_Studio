function clampStickerRotation(deg, fallback = 8) {
  if (typeof deg !== "number" || Number.isNaN(deg)) return fallback;
  const sign = deg < 0 ? -1 : 1;
  const abs = Math.min(15, Math.max(5, Math.abs(deg)));
  return sign * abs;
}

export function LightningBoltSticker({ rotation = -11, className = "" }) {
  const angle = clampStickerRotation(rotation, -11);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 76"
      style={{ transform: `rotate(${angle}deg)` }}
      className={["h-14 w-12 select-none overflow-visible", className].join(" ")}
    >
      <path
        d="M 38 4 L 10 40 L 28 40 L 22 72 L 54 32 L 35 32 Z"
        fill="#3b82f6"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function BearSticker({ rotation = 9, className = "" }) {
  const angle = clampStickerRotation(rotation, 9);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 68"
      style={{ transform: `rotate(${angle}deg)` }}
      className={["h-14 w-15 select-none overflow-visible", className].join(" ")}
    >
      {/* Left & right bear ears */}
      <circle
        cx="17"
        cy="17"
        r="10"
        fill="#ff66cf"
        stroke="#171717"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx="55"
        cy="17"
        r="10"
        fill="#ff66cf"
        stroke="#171717"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {/* Main bear head */}
      <ellipse
        cx="36"
        cy="38"
        rx="25"
        ry="22"
        fill="#ff66cf"
        stroke="#171717"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {/* Snout */}
      <ellipse
        cx="36"
        cy="43"
        rx="9"
        ry="7"
        fill="#fdfbf9"
        stroke="#171717"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {/* Eyes */}
      <circle cx="26" cy="34" r="2.6" fill="#171717" />
      <circle cx="46" cy="34" r="2.6" fill="#171717" />
      {/* Nose & smile */}
      <ellipse cx="36" cy="40.5" rx="3.2" ry="2.2" fill="#171717" />
      <path
        d="M 33 45 Q 36 48 39 45"
        fill="none"
        stroke="#171717"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function SparkleSticker({ rotation = -7, className = "" }) {
  const angle = clampStickerRotation(rotation, -7);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 68 68"
      style={{ transform: `rotate(${angle}deg)` }}
      className={["h-13 w-13 select-none overflow-visible", className].join(" ")}
    >
      <path
        d="M 34 4 Q 36 30 62 34 Q 36 38 34 64 Q 32 38 6 34 Q 32 30 34 4 Z"
        fill="#22c55e"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M 54 8 Q 55 15 62 16 Q 55 17 54 24 Q 53 17 46 16 Q 53 15 54 8 Z"
        fill="#22c55e"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function HeartWithEyesSticker({ rotation = 12, className = "" }) {
  const angle = clampStickerRotation(rotation, 12);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 66"
      style={{ transform: `rotate(${angle}deg)` }}
      className={["h-14 w-15 select-none overflow-visible", className].join(" ")}
    >
      <path
        d="M 36 58 C 36 58 8 42 8 22 C 8 12 16 6 24 6 C 30 6 34 10 36 14 C 38 10 42 6 48 6 C 56 6 64 12 64 22 C 64 42 36 58 36 58 Z"
        fill="#ff6f1e"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {/* Eyes */}
      <ellipse
        cx="28"
        cy="26"
        rx="4.2"
        ry="5.2"
        fill="#fdfbf9"
        stroke="#171717"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <ellipse
        cx="44"
        cy="26"
        rx="4.2"
        ry="5.2"
        fill="#fdfbf9"
        stroke="#171717"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="29" cy="26.5" r="2" fill="#171717" />
      <circle cx="45" cy="26.5" r="2" fill="#171717" />
      {/* Tiny grin */}
      <path
        d="M 32 36 Q 36 40 40 36"
        fill="none"
        stroke="#171717"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function StickerCluster({
  boltRotation = -11,
  bearRotation = 9,
  sparkleRotation = -7,
  heartRotation = 12,
  className = "",
}) {
  return (
    <div
      className={[
        "relative inline-flex items-center select-none",
        className,
      ].join(" ")}
    >
      <LightningBoltSticker rotation={boltRotation} className="-mr-2 -mt-4" />
      <BearSticker rotation={bearRotation} className="-mr-2 mt-3" />
      <SparkleSticker rotation={sparkleRotation} className="-mr-2 -mt-5" />
      <HeartWithEyesSticker rotation={heartRotation} className="mt-2" />
    </div>
  );
}
