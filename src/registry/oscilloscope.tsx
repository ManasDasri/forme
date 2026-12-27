"use client";
import { useEffect, useRef, useState } from "react";
import "./oscilloscope.css";

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
/** A wave you can tune by hand: across sets how fast, up and down sets how tall. It leaves its last few passes behind it. */
export function Oscilloscope({
  color = "#f2be3e",
  speed = 1,
  label = "Oscilloscope",
}: {
  color?: string;
  speed?: number;
  label?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tune = useRef({ freq: 3, amp: 0.6 });
  const [readout, setReadout] = useState(tune.current);
  const [paused, setPaused] = useState(false);
  // Read by the drawing loop, so tuning never restarts the wave.
  const phase = useRef(0);
  const live = useRef({ color, speed, redraw: () => {} });
  live.current.color = color;
  live.current.speed = speed;
  useEffect(() => live.current.redraw(), [color, readout]);
  const set = (freq: number, amp: number) => {
    tune.current = { freq: clamp(freq, 1, 9), amp: clamp(amp, 0.1, 1) };
    setReadout(tune.current);
  };
  useEffect(() => {
    const node = canvas.current!,
      context = node.getContext("2d");
    if (!context) return;
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    const eased = { ...tune.current };
    let passes: number[][] = [],
      kept = 0;
    let frame = 0,
      visible = false,
      last = performance.now(),
      width = 0,
      height = 0;
    const paint = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      const moving = !paused && !media.matches;
      if (moving) phase.current += dt * 2.2 * clamp(live.current.speed, 0, 3);
      last = now;
      const t = phase.current;
      // Ease toward the setting, so a jump of the hand is still one bending line.
      const ease = moving ? 1 - Math.exp(-dt * 14) : 1;
      eased.freq += (tune.current.freq - eased.freq) * ease;
      eased.amp += (tune.current.amp - eased.amp) * ease;
      const { freq, amp } = eased;
      context.clearRect(0, 0, width, height);
      const pad = 18,
        w = width - pad * 2,
        h = height - pad * 2 - 40,
        mid = pad + h / 2;
      context.fillStyle = "rgba(255,255,255,0.26)";
      for (let i = 0; i <= 10; i++)
        for (let j = 0; j <= 8; j++) {
          context.beginPath();
          context.arc(pad + (w * i) / 10, pad + (h * j) / 8, 1.1, 0, Math.PI * 2);
          context.fill();
        }
      context.strokeStyle = "rgba(255,255,255,0.1)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(pad, mid);
      context.lineTo(pad + w, mid);
      context.moveTo(pad + w / 2, pad);
      context.lineTo(pad + w / 2, pad + h);
      for (let i = 0; i <= 50; i++) {
        const x = pad + (w * i) / 50, len = i % 5 ? 2.5 : 5;
        context.moveTo(x, mid - len);
        context.lineTo(x, mid + len);
      }
      for (let j = 0; j <= 40; j++) {
        const y = pad + (h * j) / 40, len = j % 5 ? 2.5 : 5;
        context.moveTo(pad + w / 2 - len, y);
        context.lineTo(pad + w / 2 + len, y);
      }
      context.stroke();
      const wave: number[] = [];
      for (let x = 0; x <= w; x += 2) {
        const u = (x / w) * Math.PI * 2;
        const y =
          Math.sin(u * freq + t) * 0.78 +
          Math.sin(u * freq * 2 - t * 1.5) * 0.16 +
          Math.sin(u * freq * 3 + t * 0.7) * 0.06;
        wave.push(mid - y * amp * Math.sin((x / w) * Math.PI) * h * 0.46);
      }
      // The last few passes stay on screen, thinner and fainter the older they are.
      if (moving && now - kept > 45) {
        passes = [wave, ...passes].slice(0, 7);
        kept = now;
      } else if (!moving) passes = [];
      context.lineJoin = "round";
      context.lineCap = "round";
      context.strokeStyle = live.current.color;
      const trace = (line: number[]) => {
        context.beginPath();
        line.forEach((y, i) => context.lineTo(pad + i * 2, y));
        context.stroke();
      };
      for (let i = passes.length - 1; i > 0; i--) {
        context.globalAlpha = 0.34 * (1 - i / 7);
        context.lineWidth = 3 - i * 0.3;
        trace(passes[i]);
      }
      context.globalAlpha = 1;
      context.lineWidth = 4;
      trace(wave);
    };
    const tick = (now: number) => {
      paint(now);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      paint(last);
      if (visible && !document.hidden && !paused && !media.matches)
        frame = requestAnimationFrame(tick);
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
    <div className="forme-scope">
      <div
        className="forme-scope-screen"
        tabIndex={0}
        role="group"
        aria-label={`${label}. Left and right arrows set frequency, up and down set amplitude.`}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" && e.buttons === 0) return;
          const r = e.currentTarget.getBoundingClientRect();
          set(1 + ((e.clientX - r.left) / r.width) * 8, 1 - (e.clientY - r.top) / r.height);
        }}
        onKeyDown={(e) => {
          const { freq, amp } = tune.current;
          const next = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
          if (!next) return;
          e.preventDefault();
          set(freq + next[0], amp + next[1]);
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="forme-scope-footer">
        <span className="forme-scope-readout">
          <span>Frequency</span> {readout.freq.toFixed(1)} Hz
        </span>
        <span className="forme-scope-readout">
          <span>Amplitude</span> {readout.amp.toFixed(2)}
        </span>
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  );
}
