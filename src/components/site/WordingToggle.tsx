import type { Cut } from "@/data/explainers";

export const WORDINGS: { cut: Cut; label: string }[] = [
  { cut: "plain", label: "Plain English" },
  { cut: "technical", label: "Technical" },
];

/** The "Plain English / Technical" switch, shared by the videos and the architecture diagrams. */
const WordingToggle = ({
  label,
  value,
  onChange,
  options = WORDINGS,
}: {
  label: string;
  value: Cut;
  onChange: (cut: Cut) => void;
  options?: typeof WORDINGS;
}) => (
  <div role="group" aria-label={label} className="inline-flex rounded-lg border border-border-strong p-0.5">
    {options.map((option) => (
      <button
        key={option.cut}
        type="button"
        aria-pressed={value === option.cut}
        onClick={() => onChange(option.cut)}
        className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
          value === option.cut ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default WordingToggle;
