"use client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./bottom-sheet.css";

/** A sheet that slides up from the bottom. Drag it down, press Escape, or tap outside to close. */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const from = useRef<{ y: number; t: number } | null>(null);
  const [drag, setDrag] = useState(0);
  useEffect(() => {
    const node = dialog.current!;
    if (open && !node.open) {
      setDrag(0);
      node.showModal();
    } else if (!open && node.open) node.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={`forme-sheet ${className}`}
      data-held={from.current ? "" : undefined}
      style={drag ? { translate: `0 ${drag}px` } : undefined}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="forme-sheet-body">
        <div
          className="forme-sheet-grip"
          onPointerDown={(e) => {
            if ((e.target as Element).closest("button")) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            from.current = { y: e.clientY, t: e.timeStamp };
          }}
          onPointerMove={(e) => {
            if (!from.current) return;
            const y = e.clientY - from.current.y;
            setDrag(y > 0 ? y : y * 0.15); // Upward drags meet resistance.
          }}
          onPointerUp={(e) => {
            if (!from.current) return;
            const y = e.clientY - from.current.y;
            const fast = y / Math.max(1, e.timeStamp - from.current.t) > 0.6;
            from.current = null;
            if (y > 120 || (y > 24 && fast)) onClose();
            else setDrag(0);
          }}
          onPointerCancel={() => {
            from.current = null;
            setDrag(0);
          }}
        >
          <i aria-hidden="true" />
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
