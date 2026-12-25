"use client";
import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import "./file-drop.css";

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
/** A folder that opens when files come near and keeps them once you let go. */
export function FileDrop({
  label = "Drop files here",
  hint = "or click to choose",
  accept,
  multiple = true,
  onFiles,
  className = "",
}: {
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onFiles?: (files: File[]) => void;
  className?: string;
}) {
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const take = (list: FileList | null) => {
    const next = [...(list ?? [])].slice(0, multiple ? undefined : 1);
    if (!next.length) return;
    setFiles(next);
    onFiles?.(next);
  };
  return (
    <label
      className={`forme-drop ${className}`}
      data-over={over || undefined}
      data-full={files.length > 0 || undefined}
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
      <input type="file" accept={accept} multiple={multiple} onChange={(e) => take(e.target.files)} />
      <span className="forme-drop-folder" aria-hidden="true">
        <span className="forme-drop-back" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="forme-drop-page" style={{ "--forme-drop-i": i } as CSSProperties} />
        ))}
        <span className="forme-drop-front" />
      </span>
      <strong>{over ? "Let go to add" : files.length ? `${files.length} ${files.length === 1 ? "file" : "files"} added` : label}</strong>
      <span className="forme-drop-hint" role="status">
        {files.length ? files.slice(0, 2).map((f) => `${f.name} (${size(f.size)})`).join(", ") + (files.length > 2 ? ` and ${files.length - 2} more` : "") : hint}
      </span>
    </label>
  );
}
