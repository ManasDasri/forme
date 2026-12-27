"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./split-flap.css";

const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-&!?'";
const LONGEST = 14;
/** A departure board. Change the text and each flap clatters round to its new letter. */
export function SplitFlap({ text, length, className = "" }: { text: string; length?: number; className?: string }) {
  const size = length ?? text.length;
  const goal = text.toUpperCase().slice(0, size).padEnd(size, " ");
  const root = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [shown, setShown] = useState(" ".repeat(size));
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion:reduce)").matches);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || shown === goal) return;
    if (still) return setShown(goal);
    const id = setTimeout(
      () =>
        setShown((now) =>
          [...goal]
            .map((target, i) => {
              const current = now[i] ?? " ";
              const to = DRUM.indexOf(target),
                from = Math.max(0, DRUM.indexOf(current));
              if (current === target || to < 0) return target;
              // Skip ahead on long trips, so every letter lands within about a second.
              const left = (to - from + DRUM.length) % DRUM.length;
              return DRUM[left > LONGEST ? (to - LONGEST + DRUM.length) % DRUM.length : (from + 1) % DRUM.length];
            })
            .join(""),
        ),
      70,
    );
    return () => clearTimeout(id);
  }, [seen, shown, goal, still]);
  return (
    <span ref={root} className={`forme-flap ${className}`} style={{ "--forme-flap-cells": size } as CSSProperties}>
      <span className="forme-flap-sr">{text}</span>
      {[...goal].map((_, i) => {
        const char = shown[i] ?? " ";
        const spot = DRUM.indexOf(char);
        // A letter that is not on the drum simply appears.
        const before = spot < 0 ? " " : DRUM[(spot - 1 + DRUM.length) % DRUM.length];
        return (
          <span key={i} className="forme-flap-cell" aria-hidden="true">
            <span className="is-top">{char}</span>
            <span className="is-bottom">{char === " " ? char : still ? char : before}</span>
            {!still && (
              <span key={char} className="forme-flap-leaf">
                <span className="is-top">{before}</span>
                <span className="is-bottom">{char}</span>
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
