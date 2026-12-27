"use client";
import type { KeyboardEvent, ReactNode } from "react";
import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./combobox.css";

export interface ComboboxOption {
  value: string;
  label: string;
  /** Shown on the right, and searched after the label. */
  detail?: string;
}
const odd: Record<string, string> = { ø: "o", ł: "l", đ: "d", ð: "d", æ: "a", œ: "o", ß: "s", ı: "i", þ: "t" };
/** One plain letter for each letter, so positions still match the original. */
const fold = (text: string) =>
  [...text].map((c) => {
    const low = [...c.toLowerCase()][0];
    return odd[low] ?? (low.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC") || c);
  });
type Match = { rank: number; at: number[] };
const span = (from: number, length: number) => Array.from({ length }, (_, i) => from + i);

/** Finds where the letters sit: start of the text, start of a word, or anywhere. */
function match(query: string, text: string): Match | null {
  const q = fold(query.trim());
  const t = fold(text);
  if (!q.length) return { rank: 0, at: [] };
  const joined = t.join("\u0000") + "\u0000";
  const needle = q.join("\u0000") + "\u0000";
  let best: Match | null = null;
  for (let i = joined.indexOf(needle); i >= 0; i = joined.indexOf(needle, i + 1)) {
    const start = joined.slice(0, i).split("\u0000").length - 1;
    const rank = !start ? 0 : /[\s'’(-]/.test(t[start - 1]) ? 1 : 2;
    if (!best || rank < best.rank) best = { rank, at: span(start, q.length) };
  }
  return best;
}
/** The same, forgiving a slip or two: a wrong, missing, extra or swapped letter. */
function nearMatch(query: string, text: string): Match | null {
  const q = fold(query.trim());
  const t = fold(text);
  const allowed = q.length < 3 ? 0 : q.length < 7 ? 1 : 2;
  if (!allowed) return null;
  let best: Match | null = null;
  for (let s = 0; s < t.length; s++) {
    if (s && !/[\s'’(-]/.test(t[s - 1])) continue;
    const w = t.slice(s, s + q.length + allowed);
    const d = Array.from({ length: q.length + 1 }, (_, i) => Array.from({ length: w.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
    for (let i = 1; i <= q.length; i++)
      for (let j = 1; j <= w.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (q[i - 1] === w[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && q[i - 1] === w[j - 2] && q[i - 2] === w[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    let j = d[q.length].indexOf(Math.min(...d[q.length]));
    const rank = d[q.length][j];
    if (rank > allowed || (best && rank >= best.rank)) continue;
    // Walk back through the table to learn which letters were right.
    const at: number[] = [];
    for (let i = q.length; i > 0 && j > 0; ) {
      if (q[i - 1] === w[j - 1] && d[i][j] === d[i - 1][j - 1]) at.push(s + --j), i--;
      else if (i > 1 && j > 1 && q[i - 1] === w[j - 2] && q[i - 2] === w[j - 1] && d[i][j] === d[i - 2][j - 2] + 1) at.push(s + j - 1, s + j - 2), (i -= 2), (j -= 2);
      else if (d[i][j] === d[i - 1][j - 1] + 1) i--, j--;
      else if (d[i][j] === d[i - 1][j] + 1) i--;
      else j--;
    }
    best = { rank, at };
  }
  return best;
}
function Marked({ text, at }: { text: string; at: number[] }) {
  if (!at.length) return text;
  const parts: ReactNode[] = [];
  [...text].forEach((c, i) => {
    const on = at.includes(i);
    const last = parts.length - 1;
    const same = i && at.includes(i - 1) === on;
    if (same) parts[last] = (parts[last] as string) + c;
    else parts.push(c);
  });
  return parts.map((part, i) => (at.includes(0) === (i % 2 === 0) ? <b key={i}>{part}</b> : part));
}
/** Holds the last list still while the panel fades, so it does not refill on the way out. */
const Still = memo(
  ({ children }: { open: boolean; children: ReactNode }) => children,
  (_, next) => !next.open,
);

/** A text box that narrows a list as you type. Accents never matter and a small slip still finds it. */
export function Combobox({
  label,
  options = [],
  load,
  onCreate,
  placeholder,
  empty = "Try fewer letters.",
  value,
  defaultValue = "",
  onChange,
  name,
  className = "",
}: {
  label: string;
  options?: (ComboboxOption | string)[];
  /** Fetch options for what was typed. Called after a short pause, and aborted when the text moves on. */
  load?: (query: string, signal: AbortSignal) => Promise<(ComboboxOption | string)[]>;
  /** Offers to add what was typed. The new text becomes the value; add it to your options too. */
  onCreate?: (text: string) => void;
  placeholder?: string;
  /** A hint shown when nothing matches. */
  empty?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const glide = useRef<HTMLDivElement>(null);
  const above = useRef(false);
  const [own, setOwn] = useState(defaultValue);
  /** What is being typed, or null when the box just shows the choice. */
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [fetched, setFetched] = useState<{ state: "idle" | "loading" | "failed"; items: ComboboxOption[]; query?: string }>({ state: "idle", items: [] });
  const [again, setAgain] = useState(0);
  const [kept, setKept] = useState<ComboboxOption | null>(null);
  const current = value ?? own;

  const all = [...options, ...(load ? fetched.items : [])].map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const chosen = all.find((o) => o.value === current) ?? (kept?.value === current ? kept : null);
  const shown = query ?? chosen?.label ?? current;
  const text = (query ?? "").trim();
  const find = (by: typeof match) =>
    all
      .flatMap((option) => {
        const hit = by(text, option.label);
        const side = hit || !option.detail ? null : by(text, option.detail);
        return hit || side || fetched.query === text ? [{ option, hit, side, rank: fetched.query === text ? 0 : hit ? hit.rank : side!.rank + 3 }] : [];
      })
      .sort((a, b) => a.rank - b.rank);
  let results = find(match);
  // Slips are only considered when the letters as typed find nothing.
  const guessing = !!text && !results.length;
  if (guessing) results = find(nearMatch);
  const busy = fetched.state === "loading";
  const failed = fetched.state === "failed";
  const creatable = !!onCreate && !!text && !busy && !all.some((o) => fold(o.label).join("") === fold(text).join(""));
  const count = results.length + (creatable ? 1 : 0);
  const none = !results.length && !busy && !failed && (!!text || !load);
  const title = guessing && results.length ? "Closest we have" : "";

  useEffect(() => {
    if (!load || !open) return;
    const abort = new AbortController();
    setFetched((f) => ({ ...f, state: "loading" }));
    const wait = setTimeout(async () => {
      try {
        const items = await load(text, abort.signal);
        if (!abort.signal.aborted) setFetched({ state: "idle", query: text, items: items.map((o) => (typeof o === "string" ? { value: o, label: o } : o)) });
      } catch {
        if (!abort.signal.aborted) setFetched({ state: "failed", items: [] });
      }
    }, text ? 220 : 0);
    return () => {
      clearTimeout(wait);
      abort.abort();
    };
  }, [text, open, again]);

  const pick = (option: ComboboxOption | null) => {
    setQuery(null);
    setOpen(false);
    setKept(option);
    const next = option?.value ?? "";
    if (next === current) return;
    setOwn(next);
    onChange?.(next);
  };
  const take = (i: number) => {
    if (results[i]) return pick(results[i].option);
    if (!creatable || i !== results.length) return;
    onCreate!(text);
    pick({ value: text, label: text });
  };
  const show = () => {
    if (open) return;
    const at = results.findIndex((r) => r.option.value === current);
    setActive(at);
    setOpen(true);
  };
  const leave = () => {
    // Someone who typed the whole name and tabbed away meant it. Half a name goes back to the last choice.
    const whole = results.find((r) => fold(r.option.label).join("") === fold(text).join(""));
    if (query !== null && (whole || !text)) return pick(whole?.option ?? null);
    setQuery(null);
    setOpen(false);
  };

  const place = (fresh: boolean) => {
    const at = box.current!.getBoundingClientRect();
    const view = window.visualViewport;
    const top = view?.offsetTop ?? 0;
    const bottom = top + (view?.height ?? innerHeight);
    if (fresh) above.current = bottom - at.bottom < 260 && at.top - top > bottom - at.bottom;
    const up = above.current;
    const s = pop.current!.style;
    s.width = `${at.width}px`;
    s.left = `${Math.max(8, Math.min(at.left, innerWidth - at.width - 8))}px`;
    s.top = up ? "auto" : `${at.bottom + 8}px`;
    s.bottom = up ? `${document.documentElement.clientHeight - at.top + 8}px` : "auto";
    list.current!.style.maxHeight = `${Math.max(120, Math.min(324, (up ? at.top - top : bottom - at.bottom) - 20))}px`;
    pop.current!.dataset.side = up ? "above" : "below";
  };
  useLayoutEffect(() => {
    if (!open) return;
    const panel = pop.current!;
    place(true);
    panel.showPopover();
    const follow = (e: Event) => e.target !== list.current && place(false);
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && input.current?.blur();
    addEventListener("scroll", follow, true);
    addEventListener("resize", follow);
    window.visualViewport?.addEventListener("resize", follow);
    document.addEventListener("pointerdown", outside);
    return () => {
      panel.hidePopover();
      removeEventListener("scroll", follow, true);
      removeEventListener("resize", follow);
      window.visualViewport?.removeEventListener("resize", follow);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  useLayoutEffect(() => {
    const bar = glide.current!;
    const row = open ? list.current!.querySelector<HTMLElement>(`[data-index="${active}"]`) : null;
    if (!row) return void delete bar.dataset.on;
    const fresh = bar.dataset.on === undefined;
    bar.style.transition = fresh ? "none" : "";
    bar.style.transform = `translateY(${row.offsetTop}px)`;
    bar.style.height = `${row.offsetHeight}px`;
    bar.dataset.on = "";
    row.scrollIntoView({ block: "nearest" });
  }, [open, active, text, count, title]);
  // The panel eases to the height of what is in it now.
  useLayoutEffect(() => {
    const panel = pop.current!.firstElementChild as HTMLElement;
    if (open) panel.style.height = `${(panel.firstElementChild as HTMLElement).offsetHeight}px`;
  });
  useEffect(() => {
    const form = input.current?.form;
    const reset = () => {
      setOwn(defaultValue);
      setQuery(null);
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) show();
      else if (count) setActive((active + (e.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1) + count) % count);
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (failed) setAgain(again + 1);
      else if (active >= 0) take(active);
    } else if (e.key === "Escape" && (open || query !== null)) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      setQuery(null);
    }
  };
  const said = !open ? "" : busy ? "" : failed ? "The list did not load" : none ? `Nothing matches ${text}` : `${title ? `${title}: ` : ""}${results.length} ${results.length === 1 ? "result" : "results"}`;
  return (
    <div ref={root} className={`forme-combo ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div ref={box} className="forme-combo-box">
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && active >= 0 && active < count ? `${id}-${active}` : undefined}
          placeholder={placeholder}
          value={shown}
          onClick={(e) => {
            if (query === null) e.currentTarget.select();
            show();
          }}
          onFocus={(e) => e.target.select()}
          onBlur={leave}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(e.target.value.trim() ? 0 : -1);
            setOpen(true);
          }}
        />
        {shown ? (
          <button
            type="button"
            aria-label={`Clear ${label.toLowerCase()}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              pick(null);
              input.current?.focus();
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        ) : (
          <svg className="forme-combo-glass" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20 20" />
          </svg>
        )}
      </div>
      <div ref={pop} className="forme-combo-pop" popover="manual" onMouseDown={(e) => e.preventDefault()}>
        <div className="forme-combo-panel" data-busy={busy || undefined}>
          <Still open={open}>
            <div>
            {title && <p className="forme-combo-title">{title}</p>}
            <div ref={list} id={`${id}-list`} className="forme-combo-list" role="listbox" tabIndex={-1} aria-label={label} aria-busy={busy}>
              <div ref={glide} className="forme-combo-glide" aria-hidden="true" />
              {results.map(({ option, hit, side }, i) => (
                <div
                  key={option.value}
                  id={`${id}-${i}`}
                  data-index={i}
                  className="forme-combo-row"
                  role="option"
                  aria-selected={option.value === current}
                  onPointerMove={(e) => e.pointerType === "mouse" && setActive(i)}
                  onClick={() => take(i)}
                >
                  <span>
                    <Marked text={option.label} at={hit?.at ?? []} />
                  </span>
                  {option.detail && (
                    <small>
                      <Marked text={option.detail} at={side?.at ?? []} />
                    </small>
                  )}
                </div>
              ))}
              {creatable && (
                <div
                  id={`${id}-${results.length}`}
                  data-index={results.length}
                  className="forme-combo-row"
                  role="option"
                  aria-selected={false}
                  onPointerMove={(e) => e.pointerType === "mouse" && setActive(results.length)}
                  onClick={() => take(results.length)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 6v12M6 12h12" />
                  </svg>
                  <span>
                    Add <b>{text}</b>
                  </span>
                </div>
              )}
            </div>
            {none && !creatable && (
              <p className="forme-combo-none">
                <strong>Nothing matches{text && ` “${text}”`}</strong>
                {empty}
              </p>
            )}
            {busy && !results.length && <p className="forme-combo-none">Looking…</p>}
            {failed && (
              <p className="forme-combo-none">
                <strong>The list did not load</strong>
                <button type="button" tabIndex={-1} onClick={() => setAgain(again + 1)}>
                  Try again
                </button>
              </p>
            )}
            </div>
          </Still>
        </div>
      </div>
      <span className="forme-combo-sr" role="status">
        {said}
      </span>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
