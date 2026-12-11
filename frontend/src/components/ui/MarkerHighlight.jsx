export default function MarkerHighlight({ children, className = "" }) {
  return (
    <span
      className={[
        "relative inline-block text-[#ff6f1e] font-normal",
        className,
      ].join(" ")}
    >
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[3px] left-0 h-[8px] w-full overflow-visible"
      >
        <path
          d="M 2 7 C 24 3, 46 10, 68 6 C 88 3, 104 8, 118 5"
          fill="none"
          stroke="#ff6f1e"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
