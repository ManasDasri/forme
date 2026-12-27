"use client";
import { useEffect, useRef, useState } from "react";
import "./copy-button.css";

async function copy(text: string) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  // Plain http pages have no clipboard API, but the old way still works there.
  const area = document.createElement("textarea");
  const focused = document.activeElement as HTMLElement | null;
  area.value = text;
  area.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(area);
  area.select();
  const worked = document.execCommand("copy");
  area.remove();
  focused?.focus({ preventScroll: true });
  if (!worked) throw new Error("Copy was blocked");
}

/** Copies text with one press. The top sheet turns over to a check, or to a cross if the browser refused. */
export function CopyButton({
  value,
  label = "Copy",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [result, setResult] = useState<"copied" | "failed">("copied");
  const icon = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={`forme-copy ${className}`}
      data-state={state}
      aria-label={state === "copied" ? "Copied" : label}
      onClick={async () => {
        const next = await copy(value).then(
          () => "copied" as const,
          () => "failed" as const,
        );
        // Already showing the answer: nod, so a second press is not met with silence.
        if (state === next && !matchMedia("(prefers-reduced-motion:reduce)").matches)
          icon.current?.animate({ transform: ["none", "translateY(-3px)", "none"] }, { duration: 260, easing: "ease-out" });
        setResult(next);
        setState(next);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 1800);
      }}
    >
      <span ref={icon} className="forme-copy-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M8.5 15.5H7A2.5 2.5 0 0 1 4.5 13V6A2.5 2.5 0 0 1 7 3.5h6A2.5 2.5 0 0 1 15.5 6v1.5" />
        </svg>
        <span className="forme-copy-sheet">
          <svg viewBox="0 0 24 24">
            <rect x="8.5" y="7.5" width="11" height="13" rx="2.5" />
            <path d="M11.7 12h4.6m-4.6 4h2.8" />
          </svg>
          <svg viewBox="0 0 24 24" className="is-back" data-result={result}>
            <rect x="4.5" y="7.5" width="11" height="13" rx="2.5" />
            <path d={result === "copied" ? "m7.5 14.3 1.9 1.9 3.3-4" : "m8 12 4 4m0-4-4 4"} />
          </svg>
        </span>
      </span>
      <span className="forme-copy-status" role="status">
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : ""}
      </span>
    </button>
  );
}
