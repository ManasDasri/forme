"use client";
import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import "./vinyl-player.css";

/** A record in its sleeve. Press play and it slides out and spins. Give it a src and it plays. */
export function VinylPlayer({
  title,
  artist,
  cover,
  src,
  color = "#e9492b",
  onToggle,
  className = "",
}: {
  title: string;
  artist: string;
  cover?: string;
  /** Audio file to play. Without it, only the record moves. */
  src?: string;
  /** Label color, and the sleeve color when there is no cover. */
  color?: string;
  onToggle?: (playing: boolean) => void;
  className?: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const set = (next: boolean) => {
    setPlaying(next);
    onToggle?.(next);
  };
  return (
    <div className={`forme-vinyl ${className}`} data-playing={playing || undefined} style={{ "--forme-vinyl": color } as CSSProperties}>
      <div className="forme-vinyl-set" aria-hidden="true">
        <div className="forme-vinyl-record">
          <span />
        </div>
        <div className="forme-vinyl-sleeve">{cover ? <img src={cover} alt="" /> : <b>{title}</b>}</div>
      </div>
      <div className="forme-vinyl-info">
        <div>
          <strong>{title}</strong>
          <span>{artist}</span>
        </div>
        <button
          type="button"
          aria-pressed={playing}
          aria-label={`Play ${title}`}
          onClick={() => {
            if (!audio.current) return set(!playing);
            if (playing) audio.current.pause();
            else audio.current.play().catch(() => set(false));
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 4.8v14.4a.6.6 0 0 0 .9.5l11.3-7.2a.6.6 0 0 0 0-1L8.9 4.3a.6.6 0 0 0-.9.5Z" />}
          </svg>
        </button>
      </div>
      {src && <audio ref={audio} src={src} preload="none" onPlay={() => set(true)} onPause={() => set(false)} onEnded={() => set(false)} />}
    </div>
  );
}
