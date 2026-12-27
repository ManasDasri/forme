"use client";
import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import "./voice-note.css";

export interface VoiceWord {
  text: string;
  /** Seconds from the start. */
  at: number;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const speeds = [1, 1.5, 2];
const BARS = 42;
/** Any number of peaks, drawn as the same number of bars. Each bar keeps the loudest moment it covers. */
function wave(peaks: number[]) {
  let d = "";
  for (let i = 0; i < BARS; i++) {
    const from = Math.floor((i * peaks.length) / BARS);
    const loud = Math.max(0, ...peaks.slice(from, Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / BARS))));
    const half = 0.4 + Math.min(1, loud) * 16;
    d += `M${i * 4 + 2} ${(18 - half).toFixed(1)}V${(18 + half).toFixed(1)}`;
  }
  return d;
}
// Starting one recording pauses whichever was playing.
let playing: HTMLAudioElement | null = null;

/** A recording you can scrub by its shape or, if it has a transcript, by its words. */
export function VoiceNote({
  label,
  src,
  peaks,
  duration,
  words,
  unplayed = false,
  onPlay,
  className = "",
}: {
  /** Who it is from: "Voice note from Rosa". */
  label: string;
  /** An address, or a function that fetches one on the first press. */
  src: string | (() => Promise<string>);
  /** Loudness from 0 to 1, evenly spaced. */
  peaks: number[];
  /** In seconds. Without it the length appears once the file has loaded. */
  duration?: number;
  words?: VoiceWord[];
  /** Shows a dot until it is first played. */
  unplayed?: boolean;
  onPlay?: () => void;
  className?: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const done = useRef<SVGSVGElement>(null);
  const sweep = useRef<Animation>(undefined);
  const wanted = useRef(false);
  const [on, setOn] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [heard, setHeard] = useState(false);
  const [now, setNow] = useState(0);
  const [found, setFound] = useState(0);
  const [speed, setSpeed] = useState(1);
  const length = found || duration || 0;
  const shape = wave(peaks);
  const word = words ? words.filter((w) => w.at <= now + 0.02).length - 1 : -1;

  // The filled bars run on their own clock, so they move smoothly between the audio's own reports.
  useEffect(() => {
    if (!length) return;
    const run = done.current!.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: length * 1000, fill: "both" });
    run.pause();
    run.currentTime = audio.current!.currentTime * 1000;
    sweep.current = run;
    return () => run.cancel();
  }, [length]);
  useEffect(() => {
    const run = sweep.current;
    if (!run) return;
    run.playbackRate = speed;
    if (on && !waiting && !matchMedia("(prefers-reduced-motion: reduce)").matches) run.play();
    else run.pause();
  }, [on, waiting, speed, length]);
  // Audio reports its time about four times a second, which is too late for a short word.
  useEffect(() => {
    const next = words?.[word + 1];
    if (!on || waiting || !next) return;
    const id = setTimeout(() => audio.current && setNow(audio.current.currentTime), Math.max(20, ((next.at - audio.current!.currentTime) * 1000) / speed));
    return () => clearTimeout(id);
  }, [on, waiting, word, now, speed, words]);
  useEffect(() => {
    const el = audio.current!;
    return () => {
      wanted.current = false;
      el.pause();
      if (playing === el) playing = null;
    };
  }, []);

  const show = (t: number) => {
    setNow(t);
    const run = sweep.current;
    if (run && Math.abs(Number(run.currentTime) - t * 1000) > 90) run.currentTime = t * 1000;
  };
  const seek = (t: number) => {
    const to = Math.max(0, Math.min(length, t));
    audio.current!.currentTime = to;
    if (sweep.current) sweep.current.currentTime = to * 1000;
    setNow(to);
  };
  const toggle = async () => {
    const el = audio.current!;
    if (wanted.current) {
      wanted.current = false;
      setWaiting(false);
      setOn(false);
      return el.pause();
    }
    wanted.current = true;
    setFailed(false);
    setOn(true);
    try {
      if (!el.src || el.error) {
        setWaiting(true);
        const from = now;
        el.src = typeof src === "string" ? src : await src();
        el.currentTime = from;
        if (!wanted.current) return;
      }
      if (playing !== el) playing?.pause();
      playing = el;
      el.playbackRate = speed;
      await el.play();
      setHeard(true);
      onPlay?.();
    } catch {
      // Pausing before it has started also lands here, and is not a fault.
      if (wanted.current) setFailed(true);
      wanted.current = false;
      setOn(false);
    }
    setWaiting(false);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, PageUp: now + 5, PageDown: now - 5, Home: 0, End: length }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    seek(to);
  };
  return (
    <div role="group" aria-label={label} className={`forme-voice ${className}`} data-on={on || undefined} data-waiting={waiting || undefined}>
      <audio
        ref={audio}
        preload="none"
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setFound(e.currentTarget.duration)}
        onTimeUpdate={(e) => wanted.current && show(e.currentTarget.currentTime)}
        // Also when a headset or the lock screen starts it.
        onPlay={() => {
          wanted.current = true;
          setOn(true);
        }}
        onWaiting={() => wanted.current && setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onPause={() => {
          wanted.current = false;
          setOn(false);
        }}
        onEnded={() => {
          const reset = () => seek(0);
          if (matchMedia("(prefers-reduced-motion: reduce)").matches) return reset();
          done.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).finished.then(reset, reset);
        }}
      />
      <div className="forme-voice-row">
        <button type="button" className="forme-voice-play" aria-label={on ? "Pause" : "Play"} onClick={toggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.500v13L18.500 12Z" />
          </svg>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8.200 6v12M15.800 6v12" />
          </svg>
        </button>
        <div className="forme-voice-wave">
          <svg viewBox={`0 0 ${BARS * 4} 36`} aria-hidden="true">
            <path d={shape} />
          </svg>
          <svg ref={done} viewBox={`0 0 ${BARS * 4} 36`} aria-hidden="true">
            <path d={shape} />
          </svg>
          <input type="range" min={0} max={length || 1} step={0.05} value={Math.min(now, length)} aria-label="Position" aria-valuetext={`${clock(now)} of ${clock(length)}`} disabled={!length} onChange={(e) => seek(+e.target.value)} onKeyDown={onKeyDown} />
        </div>
        <div className="forme-voice-info">
          {!failed && <span>{length ? clock(on || now ? now : length) : ""}</span>}
          {unplayed && !failed && <b data-heard={heard || undefined}>{!heard && <span>Not played yet</span>}</b>}
          <em role="status">{failed && "Did not load. Press again"}</em>
          <button
            type="button"
            aria-label={`Speed, ${speed} times`}
            onClick={() => {
              const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
              setSpeed(next);
              audio.current!.playbackRate = next;
            }}
          >
            {speed}×
          </button>
        </div>
      </div>
      {words && (
        // Pressing a word is an extra for pointers. The slider reaches every one of them from the keyboard.
        <p>
          {words.map((w, i) => (
            <button key={i} type="button" tabIndex={-1} data-said={(now > 0 && i <= word) || undefined} data-now={((on || now > 0) && i === word) || undefined} onClick={() => seek(w.at)}>
              {w.text}
            </button>
          ))}
        </p>
      )}
    </div>
  );
}
