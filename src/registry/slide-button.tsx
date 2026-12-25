"use client";
import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import "./slide-button.css";

/** Drag the handle to the end to confirm. Arrow keys move it too, so it never needs a pointer. */
export function SlideButton({
  label = "Slide to pay",
  doneLabel = "Paid",
  onConfirm,
  className = "",
}: {
  label?: string;
  doneLabel?: string;
  onConfirm?: () => void;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const [at, setAt] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);
  const move = (next: number) => {
    if (done) return;
    const value = Math.max(0, Math.min(1, next));
    setAt(value);
    if (value < 0.985) return;
    setAt(1);
    setDone(true);
    setDragging(false);
    grab.current = null;
    onConfirm?.();
  };
  const release = () => {
    if (grab.current === null) return;
    grab.current = null;
    setDragging(false);
    if (!done) setAt(0);
  };
  return (
    <div
      ref={track}
      className={`forme-slide ${className}`}
      data-dragging={dragging || undefined}
      data-done={done || undefined}
      style={{ "--forme-slide": at } as CSSProperties}
    >
      <span className="forme-slide-fill" aria-hidden="true" />
      <span className="forme-slide-label" role="status">
        {done ? doneLabel : label}
      </span>
      <span
        className="forme-slide-handle"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(at * 100)}
        aria-valuetext={done ? doneLabel : `${Math.round(at * 100)}%`}
        aria-disabled={done || undefined}
        onPointerDown={(e) => {
          if (done) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = e.clientX;
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (grab.current === null || !track.current) return;
          move((e.clientX - grab.current) / (track.current.clientWidth - e.currentTarget.offsetWidth - 8));
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onBlur={() => !done && setAt(0)}
        onKeyDown={(e) => {
          const step = { ArrowRight: 0.2, ArrowUp: 0.2, ArrowLeft: -0.2, ArrowDown: -0.2, End: 1, Home: -1 }[e.key];
          if (step === undefined) return;
          e.preventDefault();
          move(at + step);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className="is-arrow" d="M5 12h14m-6-6 6 6-6 6" />
          <path className="is-check" pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
    </div>
  );
}
