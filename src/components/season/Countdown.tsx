import { useEffect, useState } from "react";
import { countdownParts, msUntil } from "@/lib/newYear";

/** Time left until `year` starts, updated on the second. Calls onZero once when it runs out. */
export function useCountdown(year: number, onZero?: () => void) {
  const [ms, setMs] = useState(() => msUntil(year, new Date()));

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const left = msUntil(year, new Date());
      setMs(left);
      if (left <= 0) {
        onZero?.();
        return;
      }
      timer = window.setTimeout(tick, (left % 1000) + 15);
    };
    tick();
    return () => window.clearTimeout(timer);
    // onZero is only read when the time runs out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]);

  return ms;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The digits. A digit that changes drops into place; the rest stay still. */
export const CountdownDigits = ({ ms, large = false }: { ms: number; large?: boolean }) => {
  const { days, hours, minutes, seconds } = countdownParts(ms);
  const units = [
    ...(days > 0 ? [{ label: days === 1 ? "day" : "days", value: String(days) }] : []),
    { label: large ? "hours" : "hrs", value: pad(hours) },
    { label: large ? "minutes" : "min", value: pad(minutes) },
    { label: large ? "seconds" : "sec", value: pad(seconds) },
  ];

  return (
    <span className={`flex ${large ? "gap-5 sm:gap-10" : "gap-3.5"}`}>
      {units.map(({ label, value }) => (
        <span key={label} className="text-center">
          <span
            className={`flex justify-center overflow-hidden font-display font-bold leading-none tabular-nums ${
              large ? "text-5xl sm:text-7xl" : "text-2xl"
            }`}
          >
            {[...value].map((digit, i) => (
              <span key={`${i}-${digit}`} className="countdown-digit inline-block w-[0.62em]">
                {digit}
              </span>
            ))}
          </span>
          <span className={`block ${large ? "mt-2 text-sm opacity-75 sm:text-base" : "mt-1 text-xs text-subtle"}`}>{label}</span>
        </span>
      ))}
    </span>
  );
};
