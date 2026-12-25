"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./undo-button.css";

/** Deletes after a short grace period. The same button becomes Undo while the ring runs down. */
export function UndoButton({
  label = "Delete",
  undoLabel = "Undo",
  doneLabel = "Deleted",
  seconds = 5,
  onCommit,
  onUndo,
  className = "",
}: {
  label?: string;
  undoLabel?: string;
  doneLabel?: string;
  seconds?: number;
  onCommit?: () => void;
  onUndo?: () => void;
  className?: string;
}) {
  const [phase, setPhase] = useState<"idle" | "waiting" | "done">("idle");
  const [left, setLeft] = useState(seconds);
  const commit = useRef(onCommit);
  commit.current = onCommit;
  useEffect(() => {
    if (phase !== "waiting") return;
    if (left <= 0) {
      setPhase("done");
      commit.current?.();
      return;
    }
    const id = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, left]);
  return (
    <button
      type="button"
      className={`forme-undo ${className}`}
      data-phase={phase}
      disabled={phase === "done"}
      style={{ "--forme-undo-time": `${seconds}s` } as CSSProperties}
      onClick={() => {
        if (phase === "waiting") onUndo?.();
        setLeft(seconds);
        setPhase(phase === "idle" ? "waiting" : "idle");
      }}
    >
      <span className="forme-undo-icon" aria-hidden="true">
        {phase === "waiting" ? (
          <>
            <svg viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" />
              <circle className="is-ring" cx="18" cy="18" r="15" pathLength={1} />
            </svg>
            <b key={left}>{left}</b>
          </>
        ) : (
          <svg viewBox="0 0 24 24" className="forme-undo-bin">
            <path className="is-lid" d="M4 6.5h16M9 6.5V4h6v2.5" />
            <path d="m6 6.5 1 13.5h10l1-13.5M10 11v5m4-5v5" />
          </svg>
        )}
      </span>
      <span role="status">{phase === "idle" ? label : phase === "waiting" ? undoLabel : doneLabel}</span>
    </button>
  );
}
