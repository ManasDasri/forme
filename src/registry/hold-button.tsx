"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./hold-button.css";

/** Press and hold (pointer, Space, or Enter) to confirm a consequential action. Let go early and it says so. */
export function HoldButton({
  children,
  onConfirm,
  duration = 1200,
  confirmedLabel = "Confirmed",
  shortLabel = "Keep holding",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  onConfirm?: () => void;
  duration?: number;
  confirmedLabel?: ReactNode;
  /** Shown for a moment when someone lets go too soon. */
  shortLabel?: ReactNode;
}) {
  const hint = useId();
  const fill = useRef<HTMLSpanElement>(null);
  const charge = useRef<Animation | null>(null);
  const holding = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [says, setSays] = useState<"ask" | "short" | "done">("ask");
  const confirm = useRef(onConfirm);
  confirm.current = onConfirm;
  useEffect(
    () => () => {
      charge.current?.cancel();
      clearTimeout(timer.current);
    },
    [],
  );
  // One animation, run forwards or back from wherever it is. Draining is three times faster.
  const run = (rate: number) => {
    charge.current!.updatePlaybackRate(rate);
    charge.current!.play();
  };
  const begin = () => {
    if (props.disabled || says === "done" || holding.current) return;
    holding.current = true;
    clearTimeout(timer.current);
    setSays("ask");
    if (!charge.current) {
      charge.current = fill.current!.animate({ clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, { duration, fill: "both" });
      charge.current.onfinish = () => {
        if (!holding.current) return;
        holding.current = false;
        setSays("done");
        confirm.current?.();
        timer.current = setTimeout(() => {
          setSays("ask");
          run(-3);
        }, 1600);
      };
    }
    run(1);
  };
  const end = () => {
    if (!holding.current) return;
    holding.current = false;
    setSays("short");
    timer.current = setTimeout(() => setSays("ask"), 1500);
    // Playing backwards from zero would wrap round to full.
    if (charge.current!.currentTime) return run(-3);
    charge.current!.cancel();
    charge.current = null;
  };
  const labels = (
    <span className="forme-hold-labels">
      <span data-on={says === "ask" || undefined} aria-hidden={says === "done"}>
        {children}
      </span>
      <span data-on={says === "short" || undefined} aria-hidden="true">
        {shortLabel}
      </span>
      <span data-on={says === "done" || undefined} aria-hidden={says !== "done"}>
        {confirmedLabel}
      </span>
    </span>
  );
  return (
    <button
      {...props}
      type={type}
      aria-describedby={hint}
      data-done={says === "done" || undefined}
      className={`forme-hold ${className}`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
        props.onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        end();
        props.onPointerUp?.(e);
      }}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) begin();
        }
        props.onKeyDown?.(e);
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") end();
        props.onKeyUp?.(e);
      }}
      onBlur={(e) => {
        end();
        props.onBlur?.(e);
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {labels}
      {/* The fill carries an inverted copy of the label, revealed as the hold charges. */}
      <span ref={fill} className="forme-hold-fill" aria-hidden="true">
        {labels}
      </span>
      <span id={hint} className="forme-hold-sr" hidden>
        Press and hold to confirm
      </span>
      <span className="forme-hold-sr" role="status">
        {says === "done" ? confirmedLabel : ""}
      </span>
    </button>
  );
}
