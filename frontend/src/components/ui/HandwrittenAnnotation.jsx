export default function HandwrittenAnnotation({
  children,
  direction = "down-right",
  rotation = -4,
  className = "",
}) {
  const arrowPaths = {
    "down-right": {
      viewBox: "0 0 64 48",
      curve: "M 6 6 C 24 8, 42 20, 52 40",
      curl: "M 42 35 C 47 39, 52 42, 54 39 C 56 36, 51 31, 48 34",
    },
    "down-left": {
      viewBox: "0 0 64 48",
      curve: "M 58 6 C 40 8, 22 20, 12 40",
      curl: "M 22 35 C 17 39, 12 42, 10 39 C 8 36, 13 31, 16 34",
    },
    "up-right": {
      viewBox: "0 0 64 48",
      curve: "M 6 42 C 24 40, 42 28, 52 8",
      curl: "M 42 13 C 47 9, 52 6, 54 9 C 56 12, 51 17, 48 14",
    },
  };

  const selected = arrowPaths[direction] || arrowPaths["down-right"];

  return (
    <div
      style={{ transform: `rotate(${rotation}deg)` }}
      className={[
        "inline-flex flex-col items-start gap-1 select-none",
        className,
      ].join(" ")}
    >
      <span className="font-gelica text-[20px] sm:text-[22px] font-normal leading-[1.2] text-[#ff6f1e]">
        {children}
      </span>
      <svg
        aria-hidden="true"
        viewBox={selected.viewBox}
        className="h-10 w-14 overflow-visible"
      >
        <path
          d={selected.curve}
          fill="none"
          stroke="#171717"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d={selected.curl}
          fill="none"
          stroke="#171717"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
