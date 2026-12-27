"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./word-rotator.css";

const STRIKE_MS = 420;
const OUT_MS = 240;

/**
 * A headline that changes its mind: a pen strikes the word out, and a better one is set in its place.
 * Phrases are ordinary text, so long ones wrap, and the box keeps the size of the longest so nothing shifts.
 * Resting the pointer on it holds the current phrase.
 */
export function WordRotator({
  words,
  interval = 2600,
  from,
  to,
  className = "",
}: {
  words: string[];
  /** Milliseconds each phrase stays. */
  interval?: number;
  /** Optional colors blended letter by letter across each phrase; defaults to the text color. */
  from?: string;
  to?: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "struck" | "out">("in");
  const [live, setLive] = useState(false);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    // Only cycle while on screen.
    const observer = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting && !media.matches));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // Once the pen is down it finishes, so holding never leaves a word half crossed out.
    if (words.length < 2 || !live || (held && phase === "in")) return;
    const step = {
      in: [Math.max(900, interval - STRIKE_MS - OUT_MS), () => setPhase("struck")],
      struck: [STRIKE_MS, () => setPhase("out")],
      out: [
        OUT_MS,
        () => {
          setIndex((i) => (i + 1) % words.length);
          setPhase("in");
        },
      ],
    }[phase] as [number, () => void];
    const timer = setTimeout(step[1], step[0]);
    return () => clearTimeout(timer);
  }, [phase, index, live, held, interval, words.length]);

  const phrase = words[index % words.length] ?? "";
  const total = phrase.replace(/\s/g, "").length;
  // Long phrases stagger faster, so every phrase finishes entering in about the same time.
  const step = Math.min(26, 340 / Math.max(total, 1));
  let n = 0;
  return (
    <span
      ref={root}
      className={`forme-rotator ${className}`}
      data-phase={phase}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <span className="forme-rotator-sr">{words.join(", ")}</span>
      {/* Invisible copies share one grid cell, so the box always fits the longest phrase and nothing shifts. */}
      {words.map((w) => (
        <span key={`ghost-${w}`} className="forme-rotator-ghost" aria-hidden="true">
          {w}
        </span>
      ))}
      <span key={index} className="forme-rotator-phrase" aria-hidden="true">
        {phrase.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="forme-rotator-word">
              {[...word].map((ch, c) => {
                const i = n++;
                const style = {
                  "--forme-rotator-wait": `${Math.round(i * step)}ms`,
                  ...(from && to ? { color: `color-mix(in oklab, ${from}, ${to} ${total > 1 ? (i / (total - 1)) * 100 : 0}%)` } : {}),
                } as CSSProperties;
                return (
                  <span key={c} className="forme-rotator-char" style={style}>
                    {ch}
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
      {/* A see-through copy on top carries the pen line, so it follows the phrase across line breaks. */}
      <span key={`pen-${index}`} className="forme-rotator-phrase is-pen" aria-hidden="true">
        <span>{phrase}</span>
      </span>
    </span>
  );
}
