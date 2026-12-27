"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./file-drop.css";

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
const kind = (file: File) => (file.name.includes(".") ? file.name.split(".").pop()!.slice(0, 4).toUpperCase() : "File");
const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
/** Browsers check accept in the file window but not on drop, so a dropped file is checked here. */
const fits = (file: File, accept = "") =>
  !accept.trim() ||
  accept.split(",").some((rule) => {
    const want = rule.trim().toLowerCase();
    return want.startsWith(".") ? file.name.toLowerCase().endsWith(want) : want.endsWith("/*") ? file.type.startsWith(want.slice(0, -1)) : file.type === want;
  });

interface Sheet {
  id: number;
  file: File;
  /** A preview, for images. */
  url?: string;
}
/** A folder that opens when files come near. Each file goes in as a sheet you can recognise, and can come out again. */
export function FileDrop({
  label = "Drop files here",
  hint = "or click to choose",
  accept,
  multiple = true,
  name,
  onFiles,
  className = "",
}: {
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  name?: string;
  /** Receives everything in the folder each time that changes. */
  onFiles?: (files: File[]) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const depth = useRef(0);
  const made = useRef(0);
  const held = useRef<Sheet[]>([]);
  const [over, setOver] = useState(false);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [refused, setRefused] = useState("");
  useEffect(() => () => held.current.forEach((s) => s.url && URL.revokeObjectURL(s.url)), []);
  const keep = (next: Sheet[]) => {
    held.current.forEach((s) => s.url && !next.includes(s) && URL.revokeObjectURL(s.url));
    held.current = next;
    setSheets(next);
    // The input holds the same files, so a plain form submits them too.
    const bag = new DataTransfer();
    next.forEach((s) => bag.items.add(s.file));
    input.current!.files = bag.files;
    onFiles?.(next.map((s) => s.file));
  };
  const take = (list: FileList | null) => {
    const came = [...(list ?? [])];
    const wrong = came.filter((f) => !fits(f, accept));
    setRefused(wrong.length ? `${wrong[0].name}${wrong.length > 1 ? ` and ${wrong.length - 1} more` : ""} can't go in here` : "");
    const fresh = came.filter((f) => fits(f, accept) && !(multiple && held.current.some((s) => same(s.file, f)))).slice(0, multiple ? undefined : 1);
    if (!fresh.length) return keep(held.current);
    const added = fresh.map((file) => ({ id: ++made.current, file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }));
    keep(multiple ? [...held.current, ...added] : added);
  };
  const total = sheets.reduce((sum, s) => sum + s.file.size, 0);
  return (
    <div
      className={`forme-drop ${className}`}
      data-over={over || undefined}
      onDragEnter={(e) => {
        e.preventDefault();
        depth.current++;
        setOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (!depth.current) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        depth.current = 0;
        setOver(false);
        take(e.dataTransfer.files);
      }}
    >
      <label>
        <input ref={input} type="file" name={name} accept={accept} multiple={multiple} onChange={(e) => take(e.target.files)} />
        <span className="forme-drop-folder" aria-hidden="true">
          <span className="forme-drop-back" />
          {sheets.slice(-3).map((s, i, top) => (
            <span
              key={s.id}
              className="forme-drop-page"
              style={{ "--forme-drop-turn": i - (top.length - 1) / 2, "--forme-drop-i": i, backgroundImage: s.url && `url("${s.url}")` } as CSSProperties}
            >
              {!s.url && kind(s.file)}
            </span>
          ))}
          <span className="forme-drop-front" />
        </span>
        <strong>{over ? "Let go to add" : sheets.length ? `${sheets.length} ${sheets.length === 1 ? "file" : "files"}, ${size(total)}` : label}</strong>
        <span className="forme-drop-hint" role="status" data-refused={(refused && !over) || undefined}>
          {(!over && refused) || (sheets.length ? (multiple ? "Drop or choose more" : "Drop or choose another") : hint)}
        </span>
      </label>
      {sheets.length > 0 && (
        <ul>
          {sheets.map((s) => (
            <li key={s.id}>
              <span>{s.file.name}</span>
              <small>{size(s.file.size)}</small>
              <button
                type="button"
                aria-label={`Remove ${s.file.name}`}
                onClick={async (e) => {
                  const row = e.currentTarget.closest("li")!;
                  if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
                    await row.animate([{ height: `${row.offsetHeight}px` }, { height: 0, opacity: 0 }], { duration: 180, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
                  setRefused("");
                  keep(held.current.filter((x) => x.id !== s.id));
                  input.current?.focus({ preventScroll: true });
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m7 7 10 10M17 7 7 17" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
