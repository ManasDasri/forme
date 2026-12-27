"use client";
import { useEffect, useRef, useState } from "react";
import "./undo-button.css";

/** Deletes after a short grace period. While the bin is open you can still take it back. */
export function UndoButton({
  label = "Delete",
  undoLabel = "Undo",
  doneLabel = "Deleted",
  seconds = 5,
  resetAfter,
  onCommit,
  onUndo,
  className = "",
}: {
  label?: string;
  undoLabel?: string;
  doneLabel?: string;
  seconds?: number;
  /** Milliseconds until a finished button is ready again. Left out, it stays finished. */
  resetAfter?: number;
  onCommit?: () => void;
  onUndo?: () => void;
  className?: string;
}) {
  const [phase, setPhase] = useState<"idle" | "waiting" | "done">("idle");
  const [left, setLeft] = useState(seconds);
  const fill = useRef<HTMLSpanElement>(null);
  const drain = useRef<Animation | null>(null);
  const commit = useRef(onCommit);
  commit.current = onCommit;
  useEffect(() => () => drain.current?.cancel(), []);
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
  // The color pours back from wherever it had drained to.
  const refill = () => {
    const run = drain.current;
    if (!run?.currentTime) return run?.cancel();
    run.updatePlaybackRate(-seconds / 0.45);
    run.play();
  };
  useEffect(() => {
    if (phase !== "done" || resetAfter === undefined) return;
    const id = setTimeout(() => {
      refill();
      setPhase("idle");
    }, resetAfter);
    return () => clearTimeout(id);
  }, [phase, resetAfter]);
  const press = () => {
    if (phase === "done") return;
    if (phase === "waiting") {
      onUndo?.();
      refill();
      return setPhase("idle");
    }
    drain.current?.cancel();
    drain.current = fill.current!.animate({ transform: ["none", "translateX(-101%)"] }, { duration: seconds * 1000, fill: "both" });
    setLeft(seconds);
    setPhase("waiting");
  };
  return (
    <button type="button" className={`forme-undo ${className}`} data-phase={phase} aria-disabled={phase === "done" || undefined} onClick={press}>
      <span ref={fill} className="forme-undo-fill" aria-hidden="true" />
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className="is-sheet" d="M9.5 8.5h5v8h-5z" />
        <path d="m6.3 9 .8 10.2a1.5 1.5 0 0 0 1.5 1.4h6.8a1.5 1.5 0 0 0 1.5-1.4L17.7 9" />
        <path className="is-lid" d="M4.7 6.7h14.6M9.7 6.5V4.9c0-.6.4-1 1-1h2.6c.6 0 1 .4 1 1v1.6" />
      </svg>
      <span className="forme-undo-labels">
        <span data-on={phase === "idle" || undefined} aria-hidden={phase !== "idle"}>
          {label}
        </span>
        <span data-on={phase === "waiting" || undefined} aria-hidden={phase !== "waiting"}>
          {undoLabel}
          <b aria-hidden="true">{Math.max(1, left)}</b>
        </span>
        <span data-on={phase === "done" || undefined} aria-hidden={phase !== "done"}>
          {doneLabel}
        </span>
      </span>
      <span className="forme-undo-sr" role="status">
        {phase === "waiting" ? `within ${seconds} seconds` : ""}
      </span>
    </button>
  );
}
