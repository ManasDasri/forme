"use client";
import type { ReactNode } from "react";
import "./confetti.css";

const paper = ["#e9492b", "#2b3fd0", "#f2be3e", "#2e9a57", "#f2a0b5", "#ffffff"];
/** Throws paper from a point on the screen. Call it from anywhere. Does nothing under reduced motion. */
export function throwConfetti({ x, y, count = 90, colors = paper }: { x: number; y: number; count?: number; colors?: string[] }) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "forme-confetti-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  const c = canvas.getContext("2d");
  if (!c) return;
  document.body.append(canvas);
  const bits = Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 420 + Math.random() * 620;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 9,
      turn: Math.random() * 6,
      spin: (Math.random() - 0.5) * 14,
      flip: Math.random() * 6,
      flutter: 5 + Math.random() * 8,
      color: colors[i % colors.length],
    };
  });
  const began = performance.now();
  let last = began;
  const draw = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    const age = (now - began) / 1000;
    last = now;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    let alive = false;
    for (const b of bits) {
      // Air drag slows the burst, then each piece falls at its own flutter.
      b.vx *= 1 - 1.9 * dt;
      b.vy = b.vy * (1 - 1.9 * dt) + 900 * dt;
      b.x += (b.vx + Math.sin(age * b.flutter + b.flip) * 40) * dt;
      b.y += b.vy * dt;
      if (b.y > innerHeight + 30) continue;
      alive = true;
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.turn + b.spin * age);
      c.scale(1, Math.cos(age * b.flutter + b.flip));
      c.fillStyle = b.color;
      c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.restore();
    }
    if (alive && age < 6) requestAnimationFrame(draw);
    else canvas.remove();
  };
  requestAnimationFrame(draw);
}
/** Wraps a button or link and throws confetti from it on click. */
export function Confetti({ children, count, colors, className = "" }: { children: ReactNode; count?: number; colors?: string[]; className?: string }) {
  return (
    <span
      className={`forme-confetti ${className}`}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        throwConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count, colors });
      }}
    >
      {children}
    </span>
  );
}
