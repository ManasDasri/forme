"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./photo-fan.css";

export interface FanPhoto {
  src: string;
  alt: string;
  caption?: string;
}
/** A pile of prints. It loosens when you reach for it and spreads across the table when you press. */
export function PhotoFan({ photos, label = "Spread photos", className = "" }: { photos: FanPhoto[]; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const middle = (photos.length - 1) / 2;
  return (
    <div className={`forme-photos ${className}`} data-open={open || undefined} style={{ "--forme-photos-gaps": Math.max(1, photos.length - 1) } as CSSProperties}>
      {photos.map((photo, i) => (
        <figure
          key={photo.src}
          style={
            {
              "--forme-photos-at": i - middle,
              // A small fixed scatter, so a closed pile looks handled rather than stacked by a machine.
              "--forme-photos-mess": `${((i * 47) % 13) - 6}deg`,
              zIndex: i,
            } as CSSProperties
          }
        >
          <img src={photo.src} alt={photo.alt} draggable={false} />
          {photo.caption && <figcaption>{photo.caption}</figcaption>}
        </figure>
      ))}
      <button type="button" aria-pressed={open} aria-label={label} onClick={() => setOpen(!open)} />
    </div>
  );
}
