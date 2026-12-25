"use client";
import type { PointerEvent } from "react";
import { useRef, useState } from "react";
import "./signature-pad.css";

/** Sign with a finger, pen, or mouse, in ink that thins as you speed up. Typing works too. */
export function SignaturePad({
  label = "Sign here",
  color = "#1b2f9b",
  onChange,
  className = "",
}: {
  label?: string;
  color?: string;
  /** Receives a PNG data URL when drawn, the text when typed, or null when cleared. */
  onChange?: (signature: string | null) => void;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pen = useRef<{ x: number; y: number; mx: number; my: number; t: number; w: number } | null>(null);
  const [signed, setSigned] = useState(false);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const at = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const clear = () => {
    const node = canvas.current;
    node?.getContext("2d")?.clearRect(0, 0, node.width, node.height);
    setSigned(false);
    setText("");
    onChange?.(null);
  };
  const end = () => {
    if (!pen.current) return;
    pen.current = null;
    onChange?.(canvas.current!.toDataURL("image/png"));
  };
  return (
    <div className={`forme-sign ${className}`} data-signed={signed || !!text || undefined}>
      <div className="forme-sign-paper">
        {typing ? (
          <input
            autoFocus
            aria-label={`${label}, typed`}
            value={text}
            style={{ color }}
            placeholder="Type your name"
            onChange={(e) => {
              setText(e.target.value);
              onChange?.(e.target.value || null);
            }}
          />
        ) : (
          <canvas
            ref={canvas}
            role="img"
            aria-label={signed ? "Your signature" : `${label}. Choose Type instead to use a keyboard.`}
            onPointerDown={(e) => {
              if (e.button) return;
              const node = e.currentTarget;
              node.setPointerCapture(e.pointerId);
              if (!signed) {
                // Size on first touch, when the layout is settled. Resizing later would erase the ink.
                const ratio = Math.min(devicePixelRatio || 1, 3);
                node.width = node.clientWidth * ratio;
                node.height = node.clientHeight * ratio;
                node.getContext("2d")!.scale(ratio, ratio);
              }
              const p = at(e);
              pen.current = { ...p, mx: p.x, my: p.y, t: e.timeStamp, w: 2.6 };
              const c = node.getContext("2d")!;
              c.fillStyle = color;
              c.beginPath();
              c.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
              c.fill();
              setSigned(true);
            }}
            onPointerMove={(e) => {
              const last = pen.current;
              if (!last) return;
              const p = at(e);
              const speed = Math.hypot(p.x - last.x, p.y - last.y) / Math.max(1, e.timeStamp - last.t);
              const w = last.w + (Math.max(1.1, 4 - speed * 1.7) - last.w) * 0.3;
              const mx = (last.x + p.x) / 2,
                my = (last.y + p.y) / 2;
              const c = e.currentTarget.getContext("2d")!;
              c.strokeStyle = color;
              c.lineCap = "round";
              c.lineWidth = w;
              c.beginPath();
              c.moveTo(last.mx, last.my);
              c.quadraticCurveTo(last.x, last.y, mx, my);
              c.stroke();
              pen.current = { ...p, mx, my, t: e.timeStamp, w };
            }}
            onPointerUp={end}
            onPointerCancel={end}
          />
        )}
        <span className="forme-sign-line" aria-hidden="true">
          <b>×</b>
          <i>{label}</i>
        </span>
      </div>
      <div className="forme-sign-actions">
        <button
          type="button"
          onClick={() => {
            clear();
            setTyping(!typing);
          }}
        >
          {typing ? "Draw instead" : "Type instead"}
        </button>
        <button type="button" disabled={!signed && !text} onClick={clear}>
          Clear
        </button>
      </div>
    </div>
  );
}
