"use client";
import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import "./book.css";

/** A hardback you can open. The cover swings on its spine and shows the page inside. */
export function Book({
  title,
  author,
  color = "#17493b",
  ink = "#f3efe2",
  cover,
  children,
  className = "",
}: {
  title: string;
  author?: string;
  color?: string;
  ink?: string;
  /** Replaces the plain cloth cover, for example with an image. */
  cover?: ReactNode;
  /** What the first page says. */
  children?: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`forme-book ${className}`} data-open={open || undefined} style={{ "--forme-book": color, "--forme-book-ink": ink } as CSSProperties}>
      <div className="forme-book-body">
        <div className="forme-book-back" aria-hidden="true" />
        <div className="forme-book-page" inert={!open}>
          {children}
        </div>
        <button type="button" className="forme-book-cover" aria-expanded={open} aria-label={`${open ? "Close" : "Open"} ${title}`} onClick={() => setOpen(!open)}>
          <span className="forme-book-front">
            {cover ?? (
              <>
                <strong>{title}</strong>
                {author && <span>{author}</span>}
              </>
            )}
          </span>
          <span className="forme-book-lining" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
