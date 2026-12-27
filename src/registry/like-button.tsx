"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./like-button.css";

const HEART = "M12 20.6C5.6 16.3 2.8 12.9 2.8 9.1c0-2.9 2.2-5 4.9-5 1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.7 0 4.9 2.1 4.9 5 0 3.8-2.8 7.2-9.2 11.5Z";

/** A heart that swells when you like something and breaks when you take it back. Only the digits that change roll. */
export function LikeButton({
  count = 0,
  liked,
  defaultLiked = false,
  onChange,
  label = "Like",
  className = "",
}: {
  /** Everyone else's likes. Yours is added on top. */
  count?: number;
  liked?: boolean;
  defaultLiked?: boolean;
  onChange?: (liked: boolean) => void;
  label?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultLiked);
  const [touched, setTouched] = useState(false);
  const on = liked ?? own;
  const after = (count + 1).toLocaleString("en-US");
  const before = count.toLocaleString("en-US").padStart(after.length);
  return (
    <button
      type="button"
      className={`forme-like ${className}`}
      aria-pressed={on}
      aria-label={`${label}, ${(on ? after : before).trim()}`}
      data-touched={touched || undefined}
      onClick={() => {
        setTouched(true);
        setOwn(!on);
        onChange?.(!on);
      }}
    >
      <span className="forme-like-heart" aria-hidden="true">
        {["line", "full", "left", "right"].map((part) => (
          <svg key={part} viewBox="0 0 24 24" data-part={part}>
            <path d={HEART} />
          </svg>
        ))}
      </span>
      <span className="forme-like-count" aria-hidden="true">
        {[...after].map((digit, i) =>
          digit === before[i] ? (
            <span key={after.length - i}>{digit}</span>
          ) : (
            <span key={after.length - i} className="forme-like-roll" data-new={before[i] === " " || undefined} style={{ "--forme-like-i": after.length - 1 - i } as CSSProperties}>
              <i>{before[i]}</i>
              <i>{digit}</i>
            </span>
          ),
        )}
      </span>
    </button>
  );
}
