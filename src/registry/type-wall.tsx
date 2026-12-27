"use client";
import { useEffect, useRef, useState } from "react";
import { TypeBed } from "./type-bed";
import "./type-wall.css";

const inks = ["#e9492b", "#f2be3e", "#2b3fd0", "#17493b", "#f2bfc4", "#a9cbe6", "#4b1e3f"];
/** Break words over as few lines as fill the wall best. */
function fill(words: string[], ratio: number) {
  let best = { size: 0, lines: [words.join(" ")] };
  for (let count = 1; count <= Math.min(3, words.length); count++) {
    const goal = words.join(" ").length / count;
    const lines = [""];
    for (const word of words) {
      const last = lines[lines.length - 1];
      if (last && lines.length < count && last.length + word.length / 2 > goal) lines.push(word);
      else lines[lines.length - 1] = last ? `${last} ${word}` : word;
    }
    const size = Math.min(ratio / Math.max(...lines.map((l) => l.length * 0.68 + 0.4)), 1 / (lines.length * 1.02 + 0.3));
    if (size > best.size) best = { size, lines };
  }
  return best;
}
/** A wall of glazed blocks that spells what you give it. Change the text and only the blocks that need to turn over do. */
export function TypeWall({
  text,
  src,
  relief,
  wall = "#f3f0ea",
  colors = inks,
  cell,
  clear = 0,
  font = "800 100px ui-rounded, 'Arial Rounded MT Bold', 'Helvetica Neue', Arial, sans-serif",
  className = "",
}: {
  text: string;
  /** A picture to show while there is no text, with its optional height map. */
  src?: string;
  relief?: string;
  /** Color of the empty wall. */
  wall?: string;
  /** Letters take these in turn. */
  colors?: string[];
  /** Block size in pixels. Left out, it suits the width, so words stay readable on a phone. */
  cell?: number;
  /** Share of the height to keep free of letters at the bottom, from 0 to 1. */
  clear?: number;
  /** Any canvas font. Heavy, simple letters read best. */
  font?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(0);
  const [block, setBlock] = useState(12);
  const [picture, setPicture] = useState<{ src: string; relief?: string } | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      setRatio(Math.round((width / Math.max(1, height)) * 20) / 20);
      setBlock(Math.round(Math.max(6, Math.min(15, width / 92))));
    });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  const key = colors.join();
  useEffect(() => {
    if (!ratio) return;
    if (!text.trim() && src) return setPicture({ src, relief });
    const high = 420, wide = Math.round(high * ratio), room = high * (1 - clear);
    const letters = Array.from(text.trim().replace(/\s+/g, " "));
    const { size, lines } = fill(letters.join("").split(" "), (wide / room) * 0.94);
    const draw = (ground: string, ink: (n: number) => string) => {
      const sheet = document.createElement("canvas");
      sheet.width = wide;
      sheet.height = high;
      const pen = sheet.getContext("2d")!;
      pen.fillStyle = ground;
      pen.fillRect(0, 0, wide, high);
      pen.font = font;
      pen.textBaseline = "alphabetic";
      const rough = Math.max(...lines.map((line) => pen.measureText(line).width / 100));
      const px = Math.min(size * room * 1.25, (wide * 0.9) / rough, (room * 0.84) / (lines.length * 1.08));
      pen.font = font.replace(/\d+(\.\d+)?px/, `${px}px`);
      const leading = px * 1.08;
      const cap = px * 0.72;
      let n = 0;
      lines.forEach((line, row) => {
        let x = (wide - pen.measureText(line).width) / 2;
        const y = (room - (lines.length - 1) * leading + cap) / 2 + row * leading;
        for (const letter of line) {
          if (letter !== " ") {
            pen.fillStyle = ink(n++);
            pen.fillText(letter, x, y);
          }
          x += pen.measureText(letter).width;
        }
      });
      return sheet.toDataURL();
    };
    const palette = key.split(",");
    setPicture({ src: draw(wall, (n) => palette[n % palette.length]), relief: draw("#1c1c1c", () => "#e2e2e2") });
  }, [text, src, relief, wall, key, font, ratio, clear]);
  return (
    <div ref={box} className={`forme-wall ${className}`} style={{ background: wall }}>
      <p>{text}</p>
      {picture && <TypeBed src={picture.src} relief={picture.relief} cell={cell ?? block} wave={0.25} />}
    </div>
  );
}
