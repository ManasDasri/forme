"use client";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import "./card-stack.css";

const TURN = 0.04; // degrees of tilt for each pixel moved sideways
/** One unbroken swing: out past the edge of the deck, round, and in at the back. It starts wherever the hand let go. */
function swing(card: HTMLElement, start: number, way: number, depth: number) {
  const reach = card.offsetWidth * 1.08;
  const begin = Math.asin(Math.min(1, Math.abs(start) / reach)) / Math.PI;
  const steps = 40;
  const frames: Keyframe[] = [];
  let behind = false;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // A thrown card is already moving; a pressed button has to set it off.
    const time = start ? 1 - (1 - t) ** 2.3 : t ** 1.7 / (t ** 1.7 + (1 - t) ** 2.2);
    const at = begin + (1 - begin) * time;
    const x = Math.sin(at * Math.PI) * reach * way;
    const back = time * time * (3 - 2 * time);
    const frame = {
      offset: t,
      transform: `translate(${x}px, ${back * depth * -13 - Math.sin(time * Math.PI) * 10}px) rotate(${x * TURN}deg) scale(${1 - back * depth * 0.055})`,
    };
    // It changes layer at the widest point, where it no longer touches the deck.
    if (!behind && at >= 0.5) {
      behind = true;
      frames.push({ ...frame, zIndex: 99 });
    }
    frames.push({ ...frame, zIndex: behind ? 0 : 99 });
  }
  card.animate(frames, { duration: start ? 620 : 760 });
}
/** A deck you flick through. Throw the top card either way and it swings round to the back. */
export function CardStack({
  label,
  children,
  onChange,
  className = "",
}: {
  label: string;
  children: ReactNode[];
  onChange?: (index: number) => void;
  className?: string;
}) {
  const count = children.length;
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [top, setTop] = useState(0);
  const [drag, setDrag] = useState(0);
  const hold = useRef<{ from: number; x: number; time: number; speed: number } | null>(null);
  const go = (way: number, start = 0) => {
    if (count < 2) return;
    const next = (top + 1) % count;
    const card = cards.current[top];
    if (card && !matchMedia("(prefers-reduced-motion:reduce)").matches) swing(card, start, way, Math.min(count - 1, 3));
    setTop(next);
    onChange?.(next);
  };
  const release = () => {
    const held = hold.current;
    if (!held) return;
    hold.current = null;
    setDrag(0);
    const flicked = Math.abs(held.speed) > 0.45 && Math.sign(held.speed) === Math.sign(drag);
    if (Math.abs(drag) > 90 || (flicked && Math.abs(drag) > 12)) go(Math.sign(drag), drag);
  };
  // As the top card is pulled away, the rest start to rise.
  const pull = Math.min(1, Math.abs(drag) / 200) * 0.6;
  return (
    <div role="group" aria-roledescription="card deck" aria-label={label} className={`forme-stack ${className}`}>
      <div className="forme-stack-cards" style={{ marginTop: Math.min(count - 1, 3) * 13 }}>
        {children.map((child, i) => {
          const depth = (i - top + count) % count;
          return (
            <div
              key={i}
              ref={(node) => {
                cards.current[i] = node;
              }}
              className="forme-stack-card"
              inert={depth !== 0}
              data-held={(depth === 0 && drag !== 0) || undefined}
              style={
                {
                  "--forme-stack-depth": depth ? Math.min(depth, 3) - pull : 0,
                  transform: depth ? undefined : `translate(${drag}px) rotate(${drag * TURN}deg)`,
                  transitionDelay: depth && !drag ? `${60 + depth * 45}ms` : undefined,
                  zIndex: count - depth,
                } as CSSProperties
              }
              onPointerDown={(e) => {
                if (depth || e.button || (e.target as Element).closest("a,button,input")) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                hold.current = { from: e.clientX, x: e.clientX, time: e.timeStamp, speed: 0 };
              }}
              onPointerMove={(e) => {
                const held = hold.current;
                if (!held || e.timeStamp === held.time) return;
                held.speed = held.speed * 0.4 + ((e.clientX - held.x) / (e.timeStamp - held.time)) * 0.6;
                held.x = e.clientX;
                held.time = e.timeStamp;
                setDrag(e.clientX - held.from);
              }}
              onPointerUp={release}
              onPointerCancel={() => {
                hold.current = null;
                setDrag(0);
              }}
            >
              {child}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => go(1)}>
        Next card
        <span aria-live="polite">
          {top + 1} of {count}
        </span>
      </button>
    </div>
  );
}
