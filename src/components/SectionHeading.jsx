export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  light = false,
}) {
  return (
    <div
      className={`max-w-3xl ${
        align === "left" ? "text-left" : "text-center mx-auto"
      }`}
    >
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide shadow-sm ${
            light
              ? "border-orange-400/40 bg-orange-500/15 text-orange-300"
              : "border-orange-300/70 bg-orange-100/70 text-orange-800"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500"></span>
          {eyebrow}
        </span>
      )}
      <h2
        className={`mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.35rem] lg:leading-[1.18] ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3.5 text-base sm:text-lg font-normal leading-relaxed ${
            light ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
