"use client";
import { useEffect, useRef, useState } from "react";
import "./radar-sweep.css";

type Contact = { a: number; r: number; lit: number };
const TAU = Math.PI * 2;
// Hash-like but fixed, so the server and the browser start with the same five.
const first = (): Contact[] => Array.from({ length: 5 }, (_, i) => ({ a: (i * 1.3 + 0.4) % TAU, r: 0.25 + ((i * 0.37) % 0.65), lit: -1e9 }));
const bearing = (a: number) => String(Math.round((((a + Math.PI / 2) / TAU) * 360 + 360) % 360)).padStart(3, "0");
const toRgb = (hex: string) => {
  const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#2b3fd0";
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join();
};
/** A harbour radar printed like a chart. The arm wakes each contact as it passes and calls out where it lies. */
export function RadarSweep({
  color = "#2b3fd0",
  contact = "#e9492b",
  speed = 1,
  label = "Radar sweep",
}: {
  /** The ink of the chart and the arm. */
  color?: string;
  /** The ink of the contacts. */
  contact?: string;
  speed?: number;
  label?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sweep = useRef(-0.9);
  const contacts = useRef<Contact[] | null>(null);
  contacts.current ??= first();
  const [count, setCount] = useState(5);
  const [heard, setHeard] = useState<Contact | null>(null);
  const [paused, setPaused] = useState(false);
  // Read by the drawing loop, so a new color or speed never restarts the arm.
  const live = useRef({ color, contact, speed, redraw: () => {} });
  live.current.color = color;
  live.current.contact = contact;
  live.current.speed = Math.max(0, Math.min(speed, 3));
  const add = (a: number, r: number) => {
    const placed = { a: (a + TAU) % TAU, r, lit: performance.now() };
    contacts.current = [...contacts.current!, placed].slice(-12);
    setCount(contacts.current.length);
    setHeard(placed);
    live.current.redraw();
  };
  useEffect(() => live.current.redraw(), [color, contact]);
  useEffect(() => {
    const node = canvas.current!,
      context = node.getContext("2d");
    if (!context) return;
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    let frame = 0,
      visible = false,
      last = performance.now(),
      width = 0,
      height = 0;
    const paint = (now: number) => {
      const moving = !paused && !media.matches;
      const ink = (alpha: number) => `rgba(${toRgb(live.current.color)},${alpha})`;
      const spot = (alpha: number) => `rgba(${toRgb(live.current.contact)},${alpha})`;
      const step = moving ? Math.min(0.1, (now - last) / 1000) * 1.1 * live.current.speed : 0;
      sweep.current = (sweep.current + step) % TAU;
      last = now;
      const arm = sweep.current;
      const cx = width / 2,
        cy = (height - 38) / 2,
        R = Math.min(width - 68, height - 118) / 2;
      if (R < 10) return;
      context.clearRect(0, 0, width, height);
      const circle = (x: number, y: number, r: number) => {
        context.beginPath();
        context.arc(x, y, r, 0, TAU);
      };
      context.fillStyle = "#ffffff";
      circle(cx, cy, R);
      context.fill();

      context.save();
      circle(cx, cy, R);
      context.clip();
      // The arm drags a fan of flat steps behind it, like tints on a printed chart.
      for (let i = 0; i < 9; i++) {
        context.fillStyle = ink(0.045);
        context.beginPath();
        context.moveTo(cx, cy);
        context.arc(cx, cy, R, arm - (i + 1) * 0.17, arm);
        context.fill();
      }
      context.restore();

      context.lineWidth = 1.2;
      context.strokeStyle = ink(0.26);
      for (let i = 1; i < 4; i++) {
        circle(cx, cy, (R * i) / 4);
        context.stroke();
      }
      context.beginPath();
      for (const a of [0, Math.PI / 2]) {
        context.moveTo(cx - Math.cos(a) * R, cy - Math.sin(a) * R);
        context.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      context.stroke();
      // The rim is a scale: alternating blocks of ten degrees, as on a chart border.
      context.lineWidth = 5;
      context.strokeStyle = ink(1);
      for (let d = 0; d < 36; d += 2) {
        context.beginPath();
        context.arc(cx, cy, R + 4, (d / 36) * TAU, ((d + 1) / 36) * TAU);
        context.stroke();
      }
      context.lineWidth = 1.2;
      for (const r of [1.5, 6.5]) {
        circle(cx, cy, R + r);
        context.stroke();
      }
      const size = Math.max(11, Math.min(14, R / 9));
      context.font = `600 ${size}px ${getComputedStyle(node).fontFamily}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = ink(1);
      for (let deg = 0; deg < 360; deg += R > 90 ? 30 : 90) {
        const a = (deg / 360) * TAU - Math.PI / 2;
        context.fillText(String(deg), cx + Math.cos(a) * (R + 12 + size * 0.9), cy + Math.sin(a) * (R + 10 + size * 0.7));
      }

      context.lineWidth = 3;
      context.lineCap = "round";
      context.strokeStyle = ink(1);
      context.beginPath();
      context.moveTo(cx, cy);
      context.lineTo(cx + Math.cos(arm) * (R - 3), cy + Math.sin(arm) * (R - 3));
      context.stroke();
      context.fillStyle = ink(1);
      circle(cx, cy, 6);
      context.fill();

      for (const c of contacts.current!) {
        const behind = (arm - c.a + TAU * 2) % TAU;
        // Compared with the angle just covered, so a slow frame never skips one.
        if (step && behind <= step) {
          c.lit = now;
          setHeard(c);
        }
        const age = (now - c.lit) / 1000;
        const fresh = moving ? Math.exp(-age / 1.7) : 0.8;
        const x = cx + Math.cos(c.a) * c.r * R,
          y = cy + Math.sin(c.a) * c.r * R;
        if (moving && age < 1.1) {
          const k = 1 - Math.pow(1 - age / 1.1, 3);
          context.lineWidth = 2;
          context.strokeStyle = spot((1 - k) * 0.8);
          circle(x, y, 5 + k * 16);
          context.stroke();
        }
        context.fillStyle = spot(0.3 + 0.7 * fresh);
        circle(x, y, 4.5 + 2.5 * fresh);
        context.fill();
      }
    };
    const tick = (now: number) => {
      paint(now);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      paint(last);
      if (visible && !document.hidden && !paused && !media.matches) frame = requestAnimationFrame(tick);
    };
    live.current.redraw = () => paint(performance.now());
    const resize = new ResizeObserver(() => {
      width = node.clientWidth;
      height = node.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      node.width = Math.round(width * ratio);
      node.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      start();
    });
    resize.observe(node);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", start);
    media.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      live.current.redraw = () => {};
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", start);
      media.removeEventListener("change", start);
    };
  }, [paused]);
  return (
    <div className="forme-radar">
      <button
        type="button"
        className="forme-radar-scope"
        aria-label={`${label}, ${count} contacts. Activate to place another.`}
        onClick={(e) => {
          if (e.detail === 0) return add(Math.random() * TAU, 0.2 + Math.random() * 0.7);
          const box = e.currentTarget.getBoundingClientRect();
          // The chart is measured in layout pixels, so undo any zoom on the page.
          const zoom = box.width / e.currentTarget.offsetWidth || 1;
          const w = box.width / zoom,
            h = box.height / zoom;
          const x = (e.clientX - box.left) / zoom - w / 2,
            y = (e.clientY - box.top) / zoom - (h - 38) / 2;
          const r = Math.hypot(x, y) / (Math.min(w - 68, h - 118) / 2);
          if (r <= 1) add(Math.atan2(y, x), r);
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </button>
      <div className="forme-radar-footer">
        <span>
          {heard ? (
            <>
              <i style={{ background: contact }} /> {bearing(heard.a)}°, {(heard.r * 12).toFixed(1)} nm
            </>
          ) : (
            `${count} contacts`
          )}
        </span>
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  );
}
