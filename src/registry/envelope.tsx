"use client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./envelope.css";

const WAX =
  "M20 2.5c3-.8 5 1.8 7.6 2.6 2.8.9 5.7.7 7.2 3.2 1.5 2.4.2 4.8.9 7.5.7 2.7 2.6 4.5 2 7.3-.6 2.9-3.3 3.8-4.9 6.1-1.5 2.2-1.6 5.1-4.2 6.4-2.5 1.3-4.9 0-7.7.4-2.7.4-4.8 2-7.5.9-2.7-1-3.2-3.7-5.2-5.5C6.2 29.6 3.4 29 2.5 26.3c-.9-2.7.9-4.9 1-7.7.1-2.7-1-5.1.6-7.5 1.5-2.3 4.3-2.2 6.6-3.7C13 6 17 3.3 20 2.5Z";
const HEART = "M20 27.5c-5.3-3.6-7.6-6.3-7.6-9.4 0-2.4 1.8-4.1 4-4.1 1.5 0 2.8.7 3.6 2 .8-1.3 2.1-2 3.6-2 2.2 0 4 1.7 4 4.1 0 3.1-2.3 5.8-7.6 9.4Z";
const swing = "cubic-bezier(0.45, 0, 0.25, 1)";
const settle = "cubic-bezier(0.22, 1.25, 0.4, 1)";

// One 1.7 second story, told by several actors. Offsets are shares of the whole.
const STORY: Record<string, Keyframe[]> = {
  body: [{ transform: "none", easing: swing }, { transform: "translateY(36%)", offset: 0.4, easing: swing }, { transform: "translateY(36%)", offset: 0.62, easing: settle }, { transform: "translateY(38%) scale(0.94)" }],
  left: [{ transform: "none", opacity: 1, easing: "ease-in" }, { transform: "translate(-3px, -1px) rotate(-7deg)", opacity: 1, offset: 0.06, easing: "ease-in" }, { transform: "translate(-34px, 74px) rotate(-70deg)", opacity: 0, offset: 0.3 }, { transform: "translate(-34px, 74px) rotate(-70deg)", opacity: 0 }],
  right: [{ transform: "none", opacity: 1, easing: "ease-in" }, { transform: "translate(3px, 1px) rotate(6deg)", opacity: 1, offset: 0.06, easing: "ease-in" }, { transform: "translate(40px, 66px) rotate(84deg)", opacity: 0, offset: 0.3 }, { transform: "translate(40px, 66px) rotate(84deg)", opacity: 0 }],
  flap: [{ transform: "rotateX(0deg)", zIndex: 3 }, { transform: "rotateX(0deg)", zIndex: 3, offset: 0.08, easing: "ease-in" }, { transform: "rotateX(90deg)", zIndex: 3, offset: 0.2, easing: "ease-out" }, { transform: "rotateX(91deg)", zIndex: 0, offset: 0.201, easing: "ease-out" }, { transform: "rotateX(186deg)", zIndex: 0, offset: 0.33, easing: "ease-in-out" }, { transform: "rotateX(180deg)", zIndex: 0, offset: 0.4 }, { transform: "rotateX(180deg)", zIndex: 0 }],
  // Up and out of the pocket, then forward and down in front of it.
  letter: [{ transform: "none", zIndex: 1 }, { transform: "none", zIndex: 1, offset: 0.28, easing: "cubic-bezier(0.5, 0, 0.2, 1)" }, { transform: "translateY(-108%)", zIndex: 1, offset: 0.62, easing: settle }, { transform: "translateY(-108%)", zIndex: 5, offset: 0.621, easing: settle }, { transform: "translateY(-66%) scale(1.2)", zIndex: 5 }],
  shadow: [{ opacity: 0 }, { opacity: 0, offset: 0.62 }, { opacity: 1 }],
};

/** An envelope that breaks its seal and hands you the letter. For invitations, codes, and good news. */
export function Envelope({
  children,
  label = "Open the letter",
  onOpen,
  className = "",
}: {
  /** The letter. */
  children: ReactNode;
  label?: string;
  onOpen?: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const story = useRef<Animation[]>([]);
  useEffect(() => () => story.current.forEach((a) => a.cancel()), []);
  const turn = (next: boolean) => {
    if (!story.current.length)
      story.current = [...root.current!.querySelectorAll<HTMLElement>("[data-part]")].map((el) => {
        const actor = el.animate(STORY[el.dataset.part!], { duration: 1700, fill: "both" });
        actor.pause();
        return actor;
      });
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    for (const actor of story.current) {
      // Reversing in flight turns the whole story round from wherever it is.
      actor.updatePlaybackRate(next ? 1 : -1.5);
      if (still) actor.finish();
      else actor.play();
    }
    setOpen(next);
    if (next) onOpen?.();
  };
  return (
    <div
      ref={root}
      className={`forme-envelope ${className}`}
      data-open={open || undefined}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation();
        turn(false);
        button.current!.focus();
      }}
    >
      <div className="forme-envelope-body" data-part="body">
        <span className="forme-envelope-back" aria-hidden="true" />
        <div className="forme-envelope-letter" data-part="letter" inert={!open}>
          <span className="forme-envelope-lift" data-part="shadow" aria-hidden="true" />
          <div>{children}</div>
        </div>
        <span className="forme-envelope-front" aria-hidden="true">
          <i />
        </span>
        <span className="forme-envelope-flap" data-part="flap" aria-hidden="true">
          <b />
          <i />
        </span>
        <button ref={button} type="button" aria-expanded={open} aria-label={open ? "Close the letter" : label} onClick={() => turn(!open)}>
          {["left", "right"].map((side) => (
            <svg key={side} viewBox="0 0 40 40" aria-hidden="true" data-part={side}>
              <path className="is-wax" d={WAX} />
              <circle className="is-rim" cx="20" cy="20" r="12.5" />
              <path className="is-mark" d={HEART} />
            </svg>
          ))}
        </button>
      </div>
    </div>
  );
}
