"use client";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import "./mood-slider.css";

const WORDS = ["Awful", "Bad", "Okay", "Good", "Wonderful"];
const TURN = Math.PI * 2;
const n = (v: number) => v.toFixed(2);

/** The body: a puddle when things are bad, a ball in the middle, a flower at its best. */
function body(bend: number) {
  const bloom = Math.max(0, bend) ** 1.3,
    sag = Math.max(0, -bend);
  const points = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * TURN;
    const r = 56 + bloom * 9 * Math.cos(a * 9);
    const low = Math.max(0, Math.sin(a)) ** 1.5;
    const x = 80 + r * Math.cos(a) * (1 + sag * (0.05 + low * 0.3));
    const y = 80 + r * Math.sin(a) * (1 - sag * 0.12) + sag * (9 - low * 4);
    return `${n(x)} ${n(Math.min(y, 141))}`;
  });
  return `M${points.join("L")}Z`;
}

/** A character that wilts and blooms as you drag. The feedback question people actually answer. */
export function MoodSlider({
  label = "How was it?",
  words = WORDS,
  defaultValue = 70,
  onChange,
  className = "",
}: {
  label?: string;
  words?: string[];
  defaultValue?: number;
  onChange?: (value: number) => void;
  className?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const t = value / 100;
  const word = words[Math.min(words.length - 1, Math.floor(t * words.length))];
  const bend = (t - 0.5) * 2; // -1 miserable, 1 delighted
  const joy = Math.max(0, bend),
    woe = Math.max(0, -bend);
  const beaming = t > 0.86;
  const wide = 13 + joy * 12 + woe * 3,
    corner = 98 - bend * 7,
    top = corner + (bend > 0 ? joy * 5 : -woe * 15),
    bottom = corner + (bend > 0 ? 5 + joy * 34 : -woe * 15);
  const mouth = `M${n(80 - wide)} ${n(corner)}Q80 ${n(top)} ${n(80 + wide)} ${n(corner)}Q80 ${n(bottom)} ${n(80 - wide)} ${n(corner)}Z`;
  return (
    <div className={`forme-mood ${className}`} style={{ "--forme-mood": t, "--forme-mood-joy": joy, "--forme-mood-woe": woe } as CSSProperties}>
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}shine`} cx="0.36" cy="0.24" r="0.85">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.38" stopColor="#fff" stopOpacity="0.06" />
            <stop offset="0.72" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.2" />
          </radialGradient>
          <clipPath id={`${id}mouth`}>
            <path d={mouth} />
          </clipPath>
        </defs>
        <ellipse className="forme-mood-ground" cx="80" cy="147" rx={44 + woe * 22} ry="4.5" />
        <g className="forme-mood-bob">
          <g className="forme-mood-body">
            <path d={body(bend)} />
            <path d={body(bend)} fill={`url(#${id}shine)`} />
          </g>
          <g className="forme-mood-face" style={{ transform: `translate(${n(bend * 5)}px, ${n(woe * 13 - joy * 2)}px)` }}>
            <ellipse className="forme-mood-cheek" cx="47" cy="91" rx="8.5" ry="5.5" />
            <ellipse className="forme-mood-cheek" cx="113" cy="91" rx="8.5" ry="5.5" />
            {[60, 100].map((x, i) =>
              beaming ? (
                <path key={x} className="forme-mood-line" d={`M${x - 8} 75Q${x} 62 ${x + 8} 75`} />
              ) : (
                <g key={x} className="forme-mood-eye">
                  <ellipse cx={x} cy="71" rx={6.6 + joy} ry={9 + joy * 2.4 - woe * 1.4} />
                  <circle cx={x + 2.4} cy={67 - joy * 1.6} r="2.5" />
                  {woe > 0.15 && <path className="forme-mood-line is-brow" d={i ? `M${x + 9} ${n(61 + woe * 3)}L${x - 7} ${n(60 - woe * 8)}` : `M${x - 9} ${n(61 + woe * 3)}L${x + 7} ${n(60 - woe * 8)}`} />}
                </g>
              ),
            )}
            <path className="forme-mood-line forme-mood-mouth" d={mouth} />
            {joy > 0.25 && <ellipse className="forme-mood-tongue" cx="80" cy={n(corner + 6 + joy * 13)} rx={n(wide * 0.62)} ry={n(joy * 9)} clipPath={`url(#${id}mouth)`} />}
            {t < 0.2 && <path className="forme-mood-tear" d="M52 82c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12Z" />}
          </g>
        </g>
      </svg>
      <label>
        <span>{label}</span>
        <strong key={word} aria-hidden="true">
          {word}
        </strong>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          aria-valuetext={word}
          onChange={(e) => {
            const next = Number(e.target.value);
            setValue(next);
            onChange?.(next);
          }}
        />
      </label>
    </div>
  );
}
