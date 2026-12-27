"use client";
import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import "./fridge-magnets.css";

const inks = ["#e9402f", "#2f62d9", "#f0a81c", "#2e9a57", "#8a45b8"];
/** Plastic letters on a fridge door. Drag them about, or focus one and use the arrow keys. */
export function FridgeMagnets({ text, colors = inks, className = "" }: { text: string; colors?: string[]; className?: string }) {
  const door = useRef<HTMLDivElement>(null);
  const words = text.split(/\s+/).filter(Boolean);
  const longest = Math.max(1, ...words.map((w) => [...w].length));
  let count = 0;
  const [moved, setMoved] = useState<Record<number, { x: number; y: number }>>({});
  const [top, setTop] = useState<number[]>([]);
  const hold = useRef<{ i: number; x: number; y: number; left: number; top: number } | null>(null);
  const move = (i: number, node: HTMLElement, x: number, y: number) => {
    // Keep every letter on the door.
    const room = door.current!.getBoundingClientRect();
    const spot = node.getBoundingClientRect();
    // Kept as a share of the door's width, so letters hold their place when it resizes.
    const unit = room.width / 100;
    const now = { x: (moved[i]?.x ?? 0) * unit, y: (moved[i]?.y ?? 0) * unit };
    const homeX = spot.left - now.x,
      homeY = spot.top - now.y;
    setMoved((m) => ({
      ...m,
      [i]: {
        x: Math.max(room.left - homeX, Math.min(room.right - spot.width - homeX, x * unit)) / unit,
        y: Math.max(room.top - homeY, Math.min(room.bottom - spot.height - homeY, y * unit)) / unit,
      },
    }));
  };
  const perPixel = () => 100 / door.current!.getBoundingClientRect().width;
  return (
    <div ref={door} role="group" aria-label={`Magnets spelling ${text}`} className={`forme-magnets ${className}`}>
      <div className="forme-magnets-word" style={
          {
            "--forme-magnets-all": (words.join("").length * 0.62 + (words.length - 1) * 0.3).toFixed(2),
            "--forme-magnets-longest": (longest * 0.62).toFixed(2),
            "--forme-magnets-words": Math.max(1, words.length),
          } as CSSProperties
        }
      >
        {words.map((word, w) => (
          <span key={w}>
            {[...word].map((letter) => {
              const i = count++;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Letter ${letter}, move with arrow keys`}
                  style={
                    {
                      "--forme-magnets-color": colors[i % colors.length],
                      // Fixed per letter, so server and browser agree on the mess.
                      "--forme-magnets-turn": `${((i * 37 + 11) % 23) - 11}deg`,
                      translate: moved[i] ? `${moved[i].x}cqi ${moved[i].y}cqi` : undefined,
                      zIndex: top.indexOf(i) + 1,
                    } as CSSProperties
                  }
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    hold.current = { i, x: e.clientX, y: e.clientY, left: moved[i]?.x ?? 0, top: moved[i]?.y ?? 0 };
                    setTop((t) => [...t.filter((n) => n !== i), i]);
                  }}
                  onPointerMove={(e) => {
                    const h = hold.current;
                    if (h?.i !== i) return;
                    move(i, e.currentTarget, h.left + (e.clientX - h.x) * perPixel(), h.top + (e.clientY - h.y) * perPixel());
                  }}
                  onPointerUp={() => (hold.current = null)}
                  onPointerCancel={() => (hold.current = null)}
                  onKeyDown={(e) => {
                    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
                    if (!by) return;
                    e.preventDefault();
                    move(i, e.currentTarget, (moved[i]?.x ?? 0) + by[0] * 12 * perPixel(), (moved[i]?.y ?? 0) + by[1] * 12 * perPixel());
                  }}
                >
                  {letter}
                </button>
              );
            })}
          </span>
        ))}
      </div>
    </div>
  );
}
