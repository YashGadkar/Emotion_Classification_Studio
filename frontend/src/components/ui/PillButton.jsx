export default function PillButton({
  children,
  type = "button",
  className = "",
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        "inline-flex items-center justify-center gap-2",
        "bg-[#fdfbf9] text-[#171717]",
        "border-[1.5px] border-solid border-[#171717]",
        "rounded-[20px] px-[28px] py-[10px]",
        "font-gelica text-[16px] font-medium leading-[1.5]",
        "shadow-[0px_1px_2px_rgba(0,0,0,0.25)]",
        "transition-transform duration-150 ease-out",
        "hover:bg-[#fdfbf9] hover:-translate-y-[1px] hover:shadow-[0px_1px_2px_rgba(0,0,0,0.25)]",
        "active:translate-y-0 active:shadow-[0px_1px_2px_rgba(0,0,0,0.25)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        "cursor-pointer select-none",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
