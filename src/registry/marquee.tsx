"use client";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./marquee.css";

/** An endless strip you can grab. Drag it, flick it, or rest a pointer on it, and it eases back to its own pace. */
export function Marquee({
  children,
  duration = 40,
  reverse = false,
  pauseOnHover = true,
  label,
  className = "",
}: {
  children: ReactNode;
  /** Seconds for one full pass. */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  label?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const easing = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const resting = useRef(false);
  const hand = useRef<{ x: number; time: number; speed: number; moved: number } | null>(null);
  const dragged = useRef(false);
  // A short set of items is repeated until it covers the strip.
  useEffect(() => {
    const measure = () => {
      const group = track.current?.firstElementChild as HTMLElement | undefined;
      if (group?.offsetWidth) setCopies(Math.min(24, Math.ceil(root.current!.offsetWidth / group.offsetWidth) + 1));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(root.current!);
    watch.observe(track.current!.firstElementChild!);
    return () => {
      watch.disconnect();
      clearInterval(easing.current);
    };
  }, []);
  const strip = () => track.current?.getAnimations()[0];
  const ease = (from?: number) => {
    const run = strip();
    if (!run) return;
    clearInterval(easing.current);
    if (from !== undefined) run.playbackRate = from;
    const pace = () => (resting.current ? 0 : 1);
    easing.current = setInterval(() => {
      const gap = pace() - run.playbackRate;
      const settled = Math.abs(gap) < 0.02;
      run.playbackRate = settled ? pace() : run.playbackRate + gap * 0.1;
      if (settled) clearInterval(easing.current);
    }, 16);
  };
  const rest = (still: boolean) => {
    if (!pauseOnHover || resting.current === still) return;
    resting.current = still;
    if (!hand.current) ease();
  };
  const pass = () => (track.current!.scrollWidth + parseFloat(getComputedStyle(track.current!).columnGap || "0")) / copies;
  const release = (now: number) => {
    const held = hand.current;
    hand.current = null;
    if (!held) return;
    const own = pass() / (duration * 1000);
    const speed = now - held.time > 90 ? 0 : held.speed;
    ease(Math.max(-30, Math.min(30, ((reverse ? 1 : -1) * speed) / own)));
  };
  return (
    <div
      ref={root}
      className={`forme-marquee ${className}`}
      role={label ? "region" : undefined}
      aria-label={label}
      data-reverse={reverse || undefined}
      style={{ ["--forme-marquee-duration" as string]: `${duration}s`, ["--forme-marquee-copies" as string]: copies }}
      onPointerEnter={(e) => e.pointerType === "mouse" && rest(true)}
      onPointerLeave={() => rest(false)}
      onFocus={() => rest(true)}
      onBlur={() => rest(false)}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        dragged.current = false;
        const run = strip();
        if (e.button || !run) return;
        clearInterval(easing.current);
        run.playbackRate = 0;
        hand.current = { x: e.clientX, time: e.timeStamp, speed: 0, moved: 0 };
      }}
      onPointerMove={(e) => {
        const held = hand.current;
        const run = strip();
        if (!held || !run) return;
        const by = e.clientX - held.x;
        held.moved += Math.abs(by);
        if (held.moved > 5 && !dragged.current) {
          dragged.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const whole = duration * 1000;
        const time = Number(run.currentTime) + ((reverse ? 1 : -1) * by * whole) / pass();
        run.currentTime = ((time % whole) + whole) % whole;
        held.speed = held.speed * 0.5 + (by / Math.max(1, e.timeStamp - held.time)) * 0.5;
        held.x = e.clientX;
        held.time = e.timeStamp;
      }}
      onPointerUp={(e) => release(e.timeStamp)}
      onPointerCancel={(e) => release(e.timeStamp)}
      onClickCapture={(e) => {
        // Letting go of a drag over a link should not follow it.
        if (!dragged.current) return;
        dragged.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div ref={track} className="forme-marquee-track">
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} className="forme-marquee-group" aria-hidden={i > 0 || undefined} inert={i > 0}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
