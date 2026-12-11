export default function NameLabelSticker({
  emotion = "—",
  confidence = "—",
  topVibe = "—",
  className = "",
}) {
  return (
    <div
      className={[
        "bg-[#ffffff] border border-solid border-[#171717] rounded-[8px]",
        "px-4 py-3 w-full max-w-[260px]",
        "text-[#171717] font-gelica",
        className,
      ].join(" ")}
    >
      <div className="flex items-baseline justify-between gap-2 border-b border-[#171717]/25 pb-1.5">
        <span className="font-geist text-[12px] text-[#171717]/70 shrink-0">
          name / emotion
        </span>
        <span className="font-gelica text-[20px] font-medium leading-[1.2] text-[#2b1a07] truncate">
          {emotion}
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 border-b border-[#171717]/25 py-1.5">
        <span className="font-geist text-[12px] text-[#171717]/70 shrink-0">
          class / confidence
        </span>
        <span className="font-gelica text-[16px] font-normal leading-[1.3] text-[#171717] truncate">
          {confidence}
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 pt-1.5">
        <span className="font-geist text-[12px] text-[#171717]/70 shrink-0">
          roll no. / top vibe
        </span>
        <span className="font-gelica text-[16px] font-normal leading-[1.3] text-[#ff6f1e] truncate">
          {topVibe}
        </span>
      </div>
    </div>
  );
}
