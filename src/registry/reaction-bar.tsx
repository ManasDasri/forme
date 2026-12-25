"use client";
import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import "./reaction-bar.css";

const line = { fill: "none", stroke: "#2a1010", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const faces = {
  love: {
    color: "#e2362f",
    art: (
      <>
        <path fill="#f0443c" d="M24 43C10 33 4 25.5 4 17 4 10.5 9 6.5 14.5 6.500c4.1 0 7.5 2.3 9.5 5.5 2-3.2 5.4-5.5 9.5-5.500C39 6.5 44 10.5 44 17c0 8.5-6 16-20 26Z" />
        <path fill="#fff" opacity=".5" d="M8.5 17.500c-.5-4 2-7 5.5-7.3 1.6-.1 1.7 1.5.2 1.9-2.5.7-3.8 2.5-3.9 5.2-.1 1.5-1.6 1.6-1.8.200Z" />
        <path {...line} d="M14 21.500q2.5-3.5 5 0M29 21.500q2.5-3.5 5 0M20 26.500q4 4.5 8 0" />
      </>
    ),
  },
  fire: {
    color: "#d9540b",
    art: (
      <>
        <path className="forme-react-flare" fill="#f4701f" d="M25 2c1.5 8.5 14 13 14 26.500C39 38 32.5 45 24 45S9 38 9 28.500c0-6 3-9.5 5-13.5 1.2 2.8 2.4 4.2 4.5 5C18 12.5 20.5 6.5 25 2Z" />
        <path className="forme-react-core" fill="#ffd34d" d="M24.5 19c1 5 8.5 7.5 8.5 15.500C33 40 29 43 24 43s-9-3-9-8.500C15 28 22 25 24.5 19Z" />
        <path {...line} d="M19.5 33v1.200M28.5 33v1.200M21.5 37.500q2.5 2.5 5 0" />
      </>
    ),
  },
  laugh: {
    color: "#b27400",
    art: (
      <>
        <circle cx="24" cy="24" r="20" fill="#ffc83a" />
        <path fill="#fff" opacity=".55" d="M9.5 19C11 13 15 9.5 20 8.500c1.5-.3 2 1.5.5 2-4 1.4-6.8 4.2-8.5 8.8-.6 1.5-2.8 1.2-2.5-.300Z" />
        <path fill="#5a1616" d="M13 27h22c.6 0 1 .5.9 1.100C35 34.6 30.2 39 24 39s-11-4.4-11.9-10.900c-.1-.6.3-1.1.9-1.100Z" />
        <path fill="#ff7468" d="M16.8 36.200C18.5 33.8 21 32.5 24 32.500s5.5 1.3 7.2 3.700C29.3 38 26.8 39 24 39s-5.3-1-7.2-2.800Z" />
        <path {...line} d="m12.5 15.5 6 3.3-6 3.300M35.5 15.500l-6 3.3 6 3.3" />
        <path className="forme-react-tear" fill="#4fb2f5" d="M7 23c2.5 3 3.5 4.8 3.5 6.500a3.5 3.5 0 0 1-7 0C3.5 27.8 4.5 26 7 23Z" />
        <path className="forme-react-tear is-right" fill="#4fb2f5" d="M41 23c2.5 3 3.5 4.8 3.5 6.500a3.5 3.5 0 0 1-7 0c0-1.7 1-3.5 3.5-6.500Z" />
      </>
    ),
  },
  wow: {
    color: "#2b5fc4",
    art: (
      <>
        <circle cx="24" cy="24" r="20" fill="#7db8f5" />
        <path fill="#fff" opacity=".6" d="M9.5 19C11 13 15 9.5 20 8.500c1.5-.3 2 1.5.5 2-4 1.4-6.8 4.2-8.5 8.8-.6 1.5-2.8 1.2-2.5-.300Z" />
        <path className="forme-react-brow" {...line} d="M13.5 13.500q3-2.5 6-1M34.5 13.500q-3-2.5-6-1" />
        <circle cx="17" cy="21" r="4.6" fill="#fff" />
        <circle cx="31" cy="21" r="4.6" fill="#fff" />
        <circle cx="17.5" cy="21.5" r="2.1" fill="#2a1010" />
        <circle cx="30.5" cy="21.5" r="2.1" fill="#2a1010" />
        <ellipse className="forme-react-gasp" cx="24" cy="34" rx="4.2" ry="5" fill="#5a1616" />
      </>
    ),
  },
  grow: {
    color: "#22794a",
    art: (
      <>
        <g className="forme-react-leaves">
          <path {...line} stroke="#2f8f57" strokeWidth="3" d="M24 28V15" />
          <path fill="#45b571" d="M24 17C14 18 8 13 7 4c10-.5 16.5 4 17 13Z" />
          <path fill="#2f9c5c" d="M24 19c0-8 5.5-12.5 16-12.500C39.5 15 33.5 20 24 19Z" />
        </g>
        <path fill="#c9552f" d="M12.5 30h23l-2.2 12.300A3.3 3.3 0 0 1 30 45H18a3.3 3.3 0 0 1-3.3-2.700L12.5 30Z" />
        <rect x="10" y="25.5" width="28" height="7" rx="2.6" fill="#e2703f" />
        <path {...line} d="M19.5 36.500v1.200M28.5 36.500v1.200M22 40q2 1.8 4 0" />
      </>
    ),
  },
};
export type ReactionFace = keyof typeof faces;
export interface Reaction {
  /** One of the drawn faces, or your own emoji or element. */
  icon: ReactionFace | (string & {}) | Exclude<ReactNode, string>;
  name: string;
  /** Everyone else's total, without this visitor. */
  count: number;
}
/** Little characters in a tray. Pick one and it jumps out, does its thing, and the count rolls over. */
export function ReactionBar({
  reactions,
  defaultMine = [],
  onToggle,
  label = "Reactions",
  className = "",
}: {
  reactions: Reaction[];
  defaultMine?: string[];
  onToggle?: (name: string, on: boolean) => void;
  label?: string;
  className?: string;
}) {
  const [mine, setMine] = useState(defaultMine);
  // Only the one just pressed performs, so nothing plays by itself on load.
  const [last, setLast] = useState<string | null>(null);
  return (
    <div role="group" aria-label={label} className={`forme-react ${className}`} style={{ "--forme-react-items": reactions.length } as CSSProperties}>
      {reactions.map(({ icon, name, count }) => {
        const on = mine.includes(name);
        const total = count + (on ? 1 : 0);
        const face = typeof icon === "string" && Object.hasOwn(faces, icon) ? (icon as ReactionFace) : null;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={on}
            aria-label={`${name}, ${total}`}
            data-face={face ?? "own"}
            data-fresh={last === name || undefined}
            style={face ? ({ "--forme-react-color": faces[face].color } as CSSProperties) : undefined}
            onClick={() => {
              setMine(on ? mine.filter((n) => n !== name) : [...mine, name]);
              setLast(name);
              onToggle?.(name, !on);
            }}
          >
            <span className="forme-react-lift" aria-hidden="true">
              <span className="forme-react-icon">{face ? <svg viewBox="0 0 48 48">{faces[face].art}</svg> : icon}</span>
              {on && last === name && [0, 1, 2, 3, 4, 5, 6].map((n) => <i key={n} style={{ "--forme-react-turn": `${n * 51.4 - 90}deg` } as CSSProperties} />)}
            </span>
            <span className="forme-react-count" aria-hidden="true">
              <span key={total}>{total.toLocaleString("en-US")}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
