"use client";
import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./avatar-stack.css";

export interface Person {
  name: string;
  /** A photo. Without one, or if it fails to load, a face is drawn from the name. */
  image?: string;
  /** Leave it out if you do not track presence. Drawn faces close their eyes when it is false. */
  here?: boolean;
  /** Shown under the name. Defaults to "Here now" or "Away" when `here` is given. */
  note?: string;
}

const skins = ["#f6d3b8", "#eebd97", "#d99a6c", "#b87446", "#9a5c38", "#7a4729"];
const hairs = ["#1d1716", "#33211b", "#5b3423", "#8a4b26", "#c98a3c", "#8f8f94"];
const walls = ["#a9cbe6", "#f2be3e", "#f2bfc4", "#9ccbb2", "#c9b8e8", "#f29a7f"];
const cloth = ["#2b3fd0", "#17493b", "#e9492b", "#4b1e3f", "#f7f7f4", "#f2be3e"];
/** [behind the head, over the forehead] */
const cuts = [
  ["", "M18.500 30c-2-13 4-19.500 14-19.500S47 17 45.500 30c-1.500-5-3-7.500-5-9.500-6 1.500-13 1-17-1-2.500 2.500-4 5.500-5 10.500Z"],
  ["M16 45c-3-22 1-35.500 16-35.500S51 23 48 45c-4 3.500-28 3.500-32 0Z", "M18.500 31c-1-12 4-18.500 13.500-18.500S46.500 19 45.500 31c-3-3.500-5.500-7-7-11.500-4 5.500-12 9-20 11.500Z"],
  ["M32 2a7.500 7.500 0 1 0 0 15 7.500 7.500 0 1 0 0-15Z", "M18.500 29c-1-11.500 5-17 13.500-17s14.500 5.500 13.500 17c-2-6.500-7-10-13.500-10s-11.500 3.500-13.500 10Z"],
  ["M32 6c5 0 8.500 2 10.500 5 5 1 8 5.500 7.500 10 3 4 2.500 9.500-1 12.500 0 4-3 7-7 7.500H22c-4-.5-7-3.500-7-7.500-3.500-3-4-8.500-1-12.500-.5-4.500 2.500-9 7.500-10C23.500 8 27 6 32 6Z", "M19 29c-.5-4 1-7 3.500-7.500 1-2.500 4-3.500 6-2.500 2-1.500 5-1.500 7 0 2-1 5 0 6 2.500 2.500.5 4 3.500 3.500 7.500 2-12-4-17-13-17s-15 5-13 17Z"],
  ["M15 58c1-9-1-17 0-27C16 17 22 9.500 32 9.500S48 17 49 31c1 10-1 18 0 27Z", "M18.500 33c-1-13 4-20.500 13.500-20.500S46.500 20 45.500 33c-1.500-7-6-12.500-13.500-15.500-7.500 3-12 8.500-13.500 15.500Z"],
  ["", "M18.500 27C17.500 17 23 11.500 32 11.500S46.500 17 45.500 27c-1-3.500-2.500-6-4.500-7.500H23c-2 1.500-3.500 4-4.500 7.500Z"],
  ["", "M18.500 29c-2.500-6-2-11 1-13 0-5 8-8.500 15-7 7.500 0 13 6 11 20-1.500-4-2.500-6.500-4.500-8.500-6 .500-11-.500-15.500-3-1.500 4-4.500 7-7 11.500Z"],
  ["M17 25c-6 6-5 14-2.500 20 1.500 4 6 3 6-1l1-17ZM47 25c6 6 5 14 2.500 20-1.500 4-6 3-6-1l-1-17Z", "M18.500 30c-1-12 5-18.500 13.500-18.500S46.500 18 45.500 30c-2-6-7-9-12.700-13.500h-1.600C25.500 21 20.500 24 18.500 30Z"],
] as const;

function choose(name: string, salt: number, of: number) {
  let h = 2166136261 ^ (salt * 7919);
  for (const c of name) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return ((h ^ (h >>> 13)) >>> 0) % of;
}

/** One person: their photo, or a face drawn from their name. The same name always gets the same face. */
export function AvatarFace({ name, image, here }: Person) {
  const [broken, setBroken] = useState<string>();
  if (image && image !== broken) return <img className="forme-avatars-face" src={image} alt="" draggable={false} onError={() => setBroken(image)} />;
  const [back, front] = cuts[choose(name, 1, cuts.length)];
  const tone = choose(name, 2, skins.length);
  const skin = skins[tone];
  const hair = tone > 2 ? hairs[[0, 1, 2, 5][choose(name, 3, 4)]] : hairs[choose(name, 3, hairs.length)];
  const wall = choose(name, 4, walls.length);
  // The jumper never matches the wall behind it.
  const top = cloth[(wall + 1 + choose(name, 5, 4)) % cloth.length];
  const extra = choose(name, 6, 5);
  const mouth = choose(name, 7, 3);
  const line = { fill: "none", stroke: "#1f0f0c", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg className="forme-avatars-face" viewBox="0 0 64 64" aria-hidden="true" data-asleep={here === false || undefined}>
      <path fill={walls[wall]} d="M0 0h64v64H0Z" />
      <path fill={hair} d={back} />
      <path fill={top} d="M7 66c1-11 8-15 18-16.500h14C49 51 56 55 57 66Z" />
      <path fill={skin} d="M26 40h12v9.500c0 7-12 7-12 0Z" />
      <path fill="#1f0f0c" opacity=".16" d="M26 43.500c4 3.500 8 3.500 12 0v2.500c-4 3.500-8 3.500-12 0Z" />
      <path fill={skin} d="M19 27.500c0-9 5-13.500 13-13.500s13 4.500 13 13.500c0 11-5 18-13 18s-13-7-13-18ZM19.500 27a3.600 3.600 0 1 0 0 7.200ZM44.500 27a3.600 3.600 0 1 1 0 7.200Z" />
      <path fill={hair} d={front} />
      <path fill="#e9492b" opacity=".2" d="M21.500 35.500a3 2.200 0 1 0 6 0 3 2.200 0 1 0-6 0M36.500 35.500a3 2.200 0 1 0 6 0 3 2.200 0 1 0-6 0" />
      <g className="forme-avatars-open" fill="#1f0f0c">
        <ellipse cx="26.500" cy="30" rx="1.800" ry="2.200" />
        <ellipse cx="37.500" cy="30" rx="1.800" ry="2.200" />
      </g>
      <path className="forme-avatars-shut" {...line} d="M24 30q2.500 2.200 5 0M35 30q2.500 2.200 5 0" />
      <path {...line} opacity=".45" strokeWidth="1.700" d="M32 31.500q-1.600 3 .700 3.200" />
      <path {...line} fill={mouth === 2 ? "#fff" : "none"} strokeWidth={mouth === 2 ? 1.5 : 2} d={["M28.500 38.500q3.500 3 7 0", "M28 38q3 3.500 7.500.500", "M27.500 37.500h9q-.500 5-4.500 5t-4.500-5Z"][mouth]} />
      {extra === 1 && <path {...line} stroke={tone > 3 ? "#f2be3e" : line.stroke} strokeWidth="1.700" d="M22 30a4.500 4.500 0 1 0 9 0 4.500 4.500 0 1 0-9 0M33 30a4.500 4.500 0 1 0 9 0 4.500 4.500 0 1 0-9 0M31 29.500q1-.700 2 0" />}
      {extra === 2 && <path fill="#f2be3e" d="M17.500 36.500a1.800 1.800 0 1 0 3.600 0 1.800 1.800 0 1 0-3.600 0M42.900 36.500a1.800 1.800 0 1 0 3.600 0 1.800 1.800 0 1 0-3.600 0" />}
    </svg>
  );
}

const noteOf = (p: Person) => p.note ?? (p.here === undefined ? "" : p.here ? "Here now" : "Away");

/** Faces that overlap until you reach for one, then the others move over. */
export function AvatarStack({
  label,
  people,
  max = 4,
  onSelect,
  className = "",
}: {
  /** What these people have in common, such as "Editing now". */
  label: string;
  people: Person[];
  /** Faces shown before the rest go behind a "+4" button. */
  max?: number;
  onSelect?: (person: Person) => void;
  className?: string;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const root = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const was = useRef<number | null>(null);
  const [stop, setStop] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [live, setLive] = useState(false);
  // "+1" would take the room of the face it hides.
  const shown = people.length <= max + 1 ? people : people.slice(0, max);
  const rest = people.slice(shown.length);
  const count = shown.length + (rest.length ? 1 : 0);
  const person = open === null ? undefined : shown[open];

  // Only people who join later get an entrance.
  useEffect(() => setLive(true), []);
  // A tap opens a name without focusing it on every phone, so a tap elsewhere has to close it.
  useEffect(() => {
    if (open === null) return;
    const away = (e: PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(null);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useLayoutEffect(() => {
    const el = tag.current;
    if (!el?.showPopover) return;
    if (!person) {
      if (el.matches(":popover-open")) el.hidePopover();
      was.current = null;
      return;
    }
    if (!el.matches(":popover-open")) el.showPopover();
    const box = el.getBoundingClientRect();
    const now = box.left + box.width / 2;
    if (was.current !== null && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate([{ transform: `translateX(${was.current - now}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" });
    was.current = now;
  }, [person, open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open !== null) return setOpen(null);
    const to = { ArrowRight: stop + 1, ArrowLeft: stop - 1, Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    root.current!.querySelectorAll<HTMLButtonElement>(":scope > span > button")[Math.max(0, Math.min(count - 1, to))]?.focus();
  };
  const slot = (i: number) => {
    const push = (n: number) => (open === null || n === open ? 0 : Math.sign(n - open));
    return {
      "--forme-avatars-push": push(i),
      // How far the face on the left has moved away, so the bite it takes out of this one follows it.
      "--forme-avatars-part": i ? push(i) - push(i - 1) : 9,
      "--forme-avatars-dot": i && shown[i - 1].here !== undefined ? 1 : 0,
      anchorName: `--${id}-${i}`,
      zIndex: count - i,
    } as CSSProperties;
  };
  const at = Math.min(stop, count - 1);
  return (
    <div ref={root} role="toolbar" aria-label={label} className={`forme-avatars ${className}`} data-live={live || undefined} onKeyDown={onKeyDown} onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}>
      {shown.map((p, i) => (
        <span key={p.name} style={slot(i)} data-open={open === i || undefined}>
          <button
            type="button"
            tabIndex={at === i ? 0 : -1}
            aria-label={[p.name, noteOf(p)].filter(Boolean).join(", ")}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onFocus={() => {
              setStop(i);
              setOpen(i);
            }}
            onBlur={() => setOpen(null)}
            onClick={() => {
              setOpen(i);
              onSelect?.(p);
            }}
          >
            <AvatarFace {...p} />
          </button>
          {p.here !== undefined && <i data-here={p.here || undefined} />}
        </span>
      ))}
      {rest.length > 0 && (
        <span style={slot(shown.length)}>
          <button
            type="button"
            className="forme-avatars-more"
            tabIndex={at === shown.length ? 0 : -1}
            popoverTarget={`${id}-rest`}
            aria-label={`${rest.length} more`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(null)}
            onFocus={() => setStop(shown.length)}
          >
            <b>+{rest.length}</b>
          </button>
        </span>
      )}
      <div ref={tag} popover="manual" className="forme-avatars-tag" aria-hidden="true" style={{ positionAnchor: `--${id}-${open ?? was.current ?? 0}` } as CSSProperties}>
        <strong>{person?.name}</strong>
        {person && noteOf(person)}
      </div>
      {rest.length > 0 && (
        <div id={`${id}-rest`} popover="auto" className="forme-avatars-rest" role="group" aria-label={`${label}, ${rest.length} more`} tabIndex={-1} style={{ positionAnchor: `--${id}-${shown.length}` } as CSSProperties}>
          <ul>
            {rest.map((p) => {
              const row = (
                <>
                  <AvatarFace {...p} />
                  <span>
                    <strong>{p.name}</strong>
                    {noteOf(p)}
                  </span>
                </>
              );
              return (
                <li key={p.name}>
                  {onSelect ? (
                    <button type="button" popoverTarget={`${id}-rest`} onClick={() => onSelect(p)}>
                      {row}
                    </button>
                  ) : (
                    row
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
