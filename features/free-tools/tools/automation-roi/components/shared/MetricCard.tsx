"use client";

interface Props {
  label: string;
  value: string;
  sub?: string;
  highlight?: "positive" | "negative" | "neutral" | "warning";
  size?: "sm" | "md" | "lg";
  tooltip?: string;
}

const HIGHLIGHT_STYLES = {
  positive: "border-l-forest text-forest",
  negative: "border-l-red-400 text-red-600",
  warning:  "border-l-amber-400 text-amber-700",
  neutral:  "border-l-forest-dark/20 text-forest-dark",
};

export default function MetricCard({
  label, value, sub, highlight = "neutral", size = "md", tooltip,
}: Props) {
  const valueSize = size === "lg" ? "text-3xl" : size === "md" ? "text-2xl" : "text-lg";
  const color = HIGHLIGHT_STYLES[highlight];

  return (
    <div
      className={`bg-white rounded-xl border border-forest-dark/10 border-l-4 pl-4 pr-5 py-4 ${color.split(" ")[0]} group relative`}
      title={tooltip}
    >
      <p className="text-xs font-semibold text-forest-dark/50 uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className={`font-heading font-black ${valueSize} ${color.split(" ")[1]} leading-none`}>
        {value}
      </p>
      {sub && (
        <p className="text-xs text-forest-dark/40 mt-1">{sub}</p>
      )}
    </div>
  );
}
