"use client";
import type { CSSProperties, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import "./bar-chart.css";

export interface Bar {
  label: string;
  /** One number, or one for each series. Zero or more: bars always start at zero. */
  value: number | [number, number];
}
const both = (bar: Bar) => (Array.isArray(bar.value) ? bar.value : [bar.value]).map((v) => Math.max(0, v));
const longest = (texts: string[]) => Math.max(0, ...texts.map((t) => t.length));

/** Bars from zero. Point at one and the others say how far above or below it they are. */
export function BarChart({
  label,
  data,
  series,
  target,
  horizontal = false,
  format = (v) => v.toLocaleString("en-US"),
  total,
  className = "",
}: {
  label: string;
  data: Bar[];
  /** Names for the two series, when each bar has two numbers. */
  series?: [string, string];
  /** A line to reach, such as { value: 240, label: "break even" }. */
  target?: { value: number; label: string };
  horizontal?: boolean;
  format?: (value: number) => string;
  /** The figure shown at rest. The sum of the first series unless you say otherwise. */
  total?: string;
  className?: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const [level, setLevel] = useState(0);
  const [room, setRoom] = useState({ x: 0, y: 0 });
  const area = useRef<HTMLDivElement>(null);
  const some = data.length > 0;
  useEffect(() => {
    if (!some) return;
    const watch = new ResizeObserver(([entry]) => setRoom({ x: entry.contentRect.width, y: entry.contentRect.height }));
    watch.observe(area.current!);
    return () => watch.disconnect();
  }, [some, horizontal]);
  if (!some) return null;

  const values = data.map(both);
  const main = values.map((v) => v[0]);
  const paired = values.some((v) => v.length > 1);
  const top = Math.max(...values.flat(), target?.value ?? 0) || 1;
  const last = data.length - 1;
  const here = at === null ? null : Math.min(at, last);
  const go = (i: number) => {
    const next = Math.max(0, Math.min(last, i));
    setAt(next);
    setLevel(next);
  };

  const gap = (v: number) => (v === 0 ? "same" : `${v > 0 ? "+" : "−"}${format(Math.abs(v))}`);
  const tags = main.map((v, i) => (here === null || here === i ? format(v) : gap(v - main[here])));
  // About 8.4px a character at the size used below: near enough to know what fits.
  const slot = room.x / data.length;
  const roomy = horizontal || !room.x || longest(tags) * 8.4 + 4 <= slot;
  const every = horizontal || !room.x ? 1 : Math.max(1, Math.ceil((longest(data.map((d) => d.label)) * 7.8 + 6) / slot));
  const showTag = (i: number) => !paired && (roomy || (here === null && i === main.indexOf(Math.max(...main))));
  // A number that would sit on a line moves to just past it.
  const clear = (i: number) => {
    const length = horizontal ? room.x : room.y;
    let end = (main[i] / top) * length;
    if (!length) return main[i] / top;
    const reach = horizontal ? tags[i].length * 8.4 + 12 : 20;
    const lines = [target?.value, here === null ? undefined : main[here]].filter((v) => v !== undefined).sort((a, b) => a - b);
    for (const v of lines) {
      const line = (v / top) * length;
      if (line >= end && line < end + reach) end = line;
    }
    return end / length;
  };
  const place = (portion: number) => ({ "--forme-bars-at": `${((portion - 1) * 100).toFixed(2)}%` }) as CSSProperties;
  const versus = (i: number) => {
    if (paired && series) return `${series[1]} ${format(values[i][1] ?? 0)}`;
    if (!target) return "";
    const off = main[i] - target.value;
    return off ? `${format(Math.abs(off))} ${off > 0 ? "over" : "under"} ${target.label}` : `Right on ${target.label}`;
  };
  const read = here ?? 0;
  const figure = here === null ? (total ?? format(main.reduce((a, b) => a + b, 0))) : format(main[here]);

  return (
    <div className={`forme-bars ${className}`} data-horizontal={horizontal || undefined}>
      <div className="forme-bars-head" aria-hidden="true">
        <span>{here === null ? label : data[here].label}</span>
        <strong>{figure}</strong>
        {here !== null && <b>{versus(here)}</b>}
      </div>
      <div
        className="forme-bars-plot"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-valuemin={1}
        aria-valuemax={data.length}
        aria-valuenow={read + 1}
        aria-valuetext={[data[read].label, format(main[read]), versus(read)].filter(Boolean).join(", ")}
        data-at={here ?? undefined}
        style={{ "--forme-bars-count": data.length, "--forme-bars-tag": `${longest(main.map(format)) * 8.4 + 22}px` } as CSSProperties}
        onPointerDown={(e) => pointed(e)}
        onPointerMove={(e) => pointed(e)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && here === null && go(level)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setAt(null);
          const to = {
            ArrowLeft: read - 1,
            ArrowUp: horizontal ? read - 1 : read + 1,
            ArrowRight: read + 1,
            ArrowDown: horizontal ? read + 1 : read - 1,
            Home: 0,
            End: last,
          }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          go(here === null ? level : to);
        }}
      >
        <div ref={area} className="forme-bars-lines" aria-hidden="true">
          {target && <i className="is-target" style={place(target.value / top)} />}
          <i className="is-level" data-on={here !== null || undefined} style={place(main[Math.min(level, last)] / top)} />
        </div>
        {data.map((bar, i) => (
          <div key={i} className="forme-bars-item" data-on={here === i || undefined} style={{ "--forme-bars-i": i + 1 } as CSSProperties} aria-hidden="true">
            <div className="forme-bars-area">
              {values[i].map((v, k) => (
                <span key={k} className="forme-bars-lane">
                  <i style={place(v / top)} />
                </span>
              ))}
              <span className="forme-bars-rider" data-edge={roomy ? undefined : i === 0 ? "start" : i === last ? "end" : undefined} style={place(clear(i))}>
                {showTag(i) && <b>{tags[i]}</b>}
              </span>
            </div>
            <span className="forme-bars-name">{i % every || (every > 1 && i + every > data.length) ? "" : bar.label}</span>
          </div>
        ))}
      </div>
      {(paired || target) && (
        <p className="forme-bars-key" aria-hidden="true">
          {paired && series?.map((name) => <span key={name}>{name}</span>)}
          {target && (
            <span className="is-target">
              <span>{target.label}</span> {format(target.value)}
            </span>
          )}
        </p>
      )}
      <table className="forme-bars-table">
        <caption>
          {label}
          {target && `. ${target.label}: ${format(target.value)}`}
        </caption>
        <thead>
          <tr>
            <td />
            {(paired && series ? series : [label]).map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((bar, i) => (
            <tr key={i}>
              <th scope="row">{bar.label}</th>
              {values[i].map((v, k) => (
                <td key={k}>{format(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  function pointed(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const along = horizontal ? (e.clientY - box.top) / box.height : (e.clientX - box.left) / box.width;
    go(Math.floor(along * data.length));
  }
}
