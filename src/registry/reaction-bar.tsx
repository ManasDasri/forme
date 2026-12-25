"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./reaction-bar.css";

export interface Reaction {
  emoji: string;
  name: string;
  count: number;
}
/** Emoji reactions that float off when you add one. People can pick as many as they like. */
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
  const [flying, setFlying] = useState<{ id: number; name: string }[]>([]);
  return (
    <div role="group" aria-label={label} className={`forme-react ${className}`}>
      {reactions.map(({ emoji, name, count }) => {
        const on = mine.includes(name);
        const total = count + (on ? 1 : 0);
        return (
          <button
            key={name}
            type="button"
            aria-pressed={on}
            aria-label={`${name}, ${total}`}
            onClick={() => {
              setMine(on ? mine.filter((n) => n !== name) : [...mine, name]);
              if (!on) setFlying((f) => [...f.slice(-11), ...[1, 2, 3].map((n) => ({ id: Date.now() + n, name }))]);
              onToggle?.(name, !on);
            }}
          >
            <span className="forme-react-emoji" aria-hidden="true">
              {emoji}
            </span>
            <span key={total} className="forme-react-count" aria-hidden="true">
              {total}
            </span>
            {flying
              .filter((f) => f.name === name)
              .map((f) => (
                <i
                  key={f.id}
                  aria-hidden="true"
                  style={{ "--forme-react-drift": `${((f.id * 17) % 44) - 22}px`, animationDelay: `${(f.id % 3) * 70}ms` } as CSSProperties}
                  onAnimationEnd={() => setFlying((all) => all.filter((x) => x.id !== f.id))}
                >
                  {emoji}
                </i>
              ))}
          </button>
        );
      })}
    </div>
  );
}
