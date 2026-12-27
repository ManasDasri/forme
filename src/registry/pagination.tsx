"use client";
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./pagination.css";

/** Which page each slot holds. 0 is a gap. The number of slots never changes, so nothing moves under your finger. */
const layout = (page: number, pages: number, size: number) => {
  if (pages <= size) return Array.from({ length: pages }, (_, i) => i + 1);
  const run = size - 2;
  if (page < run) return [...Array.from({ length: run }, (_, i) => i + 1), 0, pages];
  if (page > pages - run + 1) return [1, 0, ...Array.from({ length: run }, (_, i) => pages - run + 1 + i)];
  const side = (size - 5) / 2;
  return [1, 0, ...Array.from({ length: side * 2 + 1 }, (_, i) => page - side + i), 0, pages];
};

/** A button that turns into a number field where it stands. */
function Jump({ label, pages, onGo, children }: { label: string; pages: number; onGo: (page: number) => void; children: ReactNode }) {
  const [text, setText] = useState<string | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const left = useRef(false);
  useEffect(() => {
    if (text !== null || !left.current) return;
    left.current = false;
    button.current?.focus();
  }, [text]);
  if (text === null)
    return (
      <button ref={button} type="button" aria-label={label} data-jump="" onClick={() => setText("")}>
        {children}
      </button>
    );
  const finish = () => {
    setText(null);
    if (Number(text)) onGo(Math.min(pages, Number(text)));
  };
  return (
    <input
      autoFocus
      value={text}
      inputMode="numeric"
      enterKeyHint="go"
      autoComplete="off"
      aria-label={`Go to page, 1 to ${pages}`}
      onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, String(pages).length))}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "Enter") {
          e.preventDefault();
          left.current = !Number(text);
          finish();
        } else if (e.key === "Escape") {
          e.stopPropagation();
          left.current = true;
          setText(null);
        }
      }}
      // Number pads on phones have no Enter key, so leaving the field counts as going.
      onBlur={finish}
    />
  );
}

/** Page numbers that keep their width on every page. Press a gap and type where you want to be. */
export function Pagination({
  pages,
  page,
  defaultPage = 1,
  onChange,
  href,
  label = "Pages",
  className = "",
}: {
  /** How many there are. */
  pages: number;
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Makes every page a real link, such as "/archive?page={page}". With onChange too, plain clicks call that instead. */
  href?: string;
  label?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultPage);
  const root = useRef<HTMLElement>(null);
  const follow = useRef(false);
  const current = Math.max(1, Math.min(page ?? own, pages));
  const [seen, setSeen] = useState({ now: current, before: current });
  if (seen.now !== current) setSeen({ now: current, before: seen.now });
  const before = seen.before;

  const to = (n: number) => href?.replace("{page}", String(n));
  const go = (n: number, stay = false) => {
    if (n < 1 || n > pages) return;
    follow.current = !stay;
    if (href && !onChange) return location.assign(to(n)!);
    if (n === current) return root.current!.querySelectorAll<HTMLElement>("[aria-current], [data-here] button").forEach((node) => node.focus());
    setOwn(n);
    onChange?.(n);
  };
  // The slot you pressed may hold another number now, so keep focus on the page rather than the slot.
  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    root.current!.querySelectorAll<HTMLElement>("[aria-current], [data-here] button").forEach((node) => node.focus({ preventScroll: true }));
  }, [current]);

  const item = (n: number, name: string, children: ReactNode, stay = false) => {
    const off = n < 1 || n > pages;
    const shared = { "aria-label": name, "aria-current": !stay && n === current ? ("page" as const) : undefined, "aria-disabled": off || undefined };
    if (!href)
      return (
        <button type="button" {...shared} onClick={() => go(n, stay)}>
          {children}
        </button>
      );
    return (
      <a
        {...shared}
        href={off ? undefined : to(n)}
        role={off ? "link" : undefined}
        rel={stay ? (n < current ? "prev" : "next") : undefined}
        onClick={(e: MouseEvent) => {
          if (!onChange || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          go(n, stay);
        }}
      >
        {children}
      </a>
    );
  };
  const arrow = (d: string) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );

  return (
    <nav ref={root} aria-label={label} className={`forme-pages ${className}`} data-long={pages > 999 || undefined}>
      <div className="forme-pages-tray">
        {item(current - 1, "Previous page", arrow("m14 6-6 6 6 6"), true)}
        {[7, 5].map((size) => {
          const slots = layout(current, pages, size);
          const was = layout(Math.min(before, pages), pages, size);
          return (
            <ol key={size} data-size={size}>
              <i aria-hidden="true" style={{ transform: `translateX(${slots.indexOf(current) * 100}%)` }} />
              {slots.map((n, i) => {
                const old = was.indexOf(n);
                const shift = old < 0 ? (current > before ? 1 : -1) : old - i;
                return (
                  <li key={i}>
                    {n ? (
                      item(
                        n,
                        `Page ${n}`,
                        <span key={n} data-new={old < 0 || undefined} style={{ "--forme-pages-shift": shift } as CSSProperties}>
                          {n}
                        </span>,
                      )
                    ) : (
                      <Jump label={`Go to a page from ${slots[i - 1] + 1} to ${slots[i + 1] - 1}`} pages={pages} onGo={go}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 12h.01M12 12h.01M18 12h.01" />
                        </svg>
                      </Jump>
                    )}
                  </li>
                );
              })}
            </ol>
          );
        })}
        <div data-here="">
          <Jump label={`Page ${current} of ${pages}. Go to another page`} pages={pages} onGo={go}>
            <b>{current}</b> of {pages}
          </Jump>
        </div>
        {item(current + 1, "Next page", arrow("m10 6 6 6-6 6"), true)}
      </div>
      <span role="status">{before === current ? "" : `Page ${current} of ${pages}`}</span>
    </nav>
  );
}
