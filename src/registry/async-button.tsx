"use client";
import type { ButtonHTMLAttributes } from "react";
import { useEffect, useRef, useState } from "react";
import "./async-button.css";

type Phase = "idle" | "pending" | "done" | "failed";
/** A button that follows a promise: idle, working, then done or failed, without changing size. */
export function AsyncButton({
  children,
  onAction,
  pendingLabel = "Saving",
  doneLabel = "Saved",
  failedLabel = "Try again",
  resetAfter = 2200,
  className = "",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "type"> & {
  onAction: () => Promise<unknown>;
  pendingLabel?: string;
  doneLabel?: string;
  failedLabel?: string;
  resetAfter?: number;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  const run = async () => {
    if (phase === "pending") return;
    clearTimeout(timer.current);
    setPhase("pending");
    const began = performance.now();
    let next: Phase = "done";
    try {
      await onAction();
    } catch {
      next = "failed";
    }
    // Work that ends at once would flash its label too fast to read.
    await new Promise((ready) => setTimeout(ready, Math.max(0, 500 - (performance.now() - began))));
    if (!mounted.current) return;
    setPhase(next);
    if (next === "done") timer.current = setTimeout(() => setPhase("idle"), resetAfter);
  };
  const row = (name: Phase, content: React.ReactNode, icon?: React.ReactNode) => (
    <span data-current={phase === name || undefined} aria-hidden={phase !== name}>
      {icon}
      {content}
    </span>
  );
  return (
    <button {...props} type="button" className={`forme-async ${className}`} data-phase={phase} aria-busy={phase === "pending"} onClick={run}>
      <span className="forme-async-rows" role="status">
        {row("idle", children)}
        {row("pending", pendingLabel, <i className="forme-async-spin" />)}
        {row(
          "done",
          doneLabel,
          <svg viewBox="0 0 24 24">
            <path pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>,
        )}
        {row(
          "failed",
          failedLabel,
          <svg viewBox="0 0 24 24">
            <path pathLength={1} d="M12 6v8m0 4v.01" />
          </svg>,
        )}
      </span>
    </button>
  );
}
