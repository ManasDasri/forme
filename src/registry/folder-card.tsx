"use client";
import type { AnchorHTMLAttributes, CSSProperties, ReactNode } from "react";
import "./folder-card.css";

/** A project folder with its papers showing. They slide out further when you reach for it. */
export function FolderCard({
  title,
  detail,
  papers = [],
  color = "#e9b949",
  className = "",
  style,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "title"> & {
  title: ReactNode;
  detail?: ReactNode;
  /** Up to three sheets: images, or anything that fills its box. */
  papers?: ReactNode[];
  color?: string;
}) {
  return (
    <a {...props} className={`forme-folder ${className}`} style={{ "--forme-folder": color, ...style } as CSSProperties}>
      <span className="forme-folder-back" aria-hidden="true" />
      {papers.slice(0, 3).map((paper, i) => (
        <span key={i} className="forme-folder-paper" data-at={i} aria-hidden="true">
          {paper}
        </span>
      ))}
      <span className="forme-folder-front">
        <strong>{title}</strong>
        {detail && <span>{detail}</span>}
      </span>
    </a>
  );
}
