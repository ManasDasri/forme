"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./data-table.css";

export interface DataColumn<Row> {
  key: Extract<keyof Row, string>;
  label: string;
  /** Use "end" for numbers, so the digits line up. */
  align?: "start" | "end";
  /** What the cell shows. Sorting still uses the raw value. */
  format?: (row: Row) => ReactNode;
  /** false for a column that makes no sense in order, or a function that returns what to sort by. */
  sort?: boolean | ((row: Row) => string | number | null | undefined);
}
export interface DataAction<Row> {
  label: string;
  onClick: (rows: Row[]) => void;
  /** Leave the rows ticked afterwards. */
  keep?: boolean;
}
const words = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** A real table. Sort it and each row travels to its new place, so you can keep an eye on one. */
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  actions,
  defaultSort,
  loading = false,
  empty = "Nothing here yet",
  maxHeight,
  className = "",
}: {
  label: string;
  /** The first column names the row and stays put when the rest scrolls sideways. */
  columns: DataColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Rows can be ticked when there is something to do with them. */
  actions?: DataAction<Row>[];
  defaultSort?: { key: Extract<keyof Row, string>; descending?: boolean };
  loading?: boolean;
  empty?: ReactNode;
  /** Scroll inside this height, with the header held at the top. */
  maxHeight?: number | string;
  className?: string;
}) {
  const [sort, setSort] = useState<{ key: string; descending?: boolean } | null>(defaultSort ?? null);
  const [picked, setPicked] = useState<string[]>([]);
  const [lastCount, setLastCount] = useState(0);
  const anchor = useRef<string | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const all = useRef<HTMLInputElement>(null);
  const tops = useRef(new Map<string, number>());

  const raw = (row: Row, column: DataColumn<Row>) =>
    typeof column.sort === "function" ? column.sort(row) : (row[column.key] as string | number | null | undefined);
  const by = columns.find((c) => c.key === sort?.key);
  const sorted = by
    ? [...rows].sort((a, b) => {
        const x = raw(a, by),
          y = raw(b, by);
        // Blanks go last, whichever way round.
        if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
        const order = typeof x === "number" && typeof y === "number" ? x - y : words.compare(String(x), String(y));
        return sort!.descending ? -order : order;
      })
    : rows;
  const ids = sorted.map(rowKey);
  const chosen = picked.filter((id) => ids.includes(id));
  const count = chosen.length;

  const pick = (next: string[]) => {
    setPicked(next);
    if (next.length) setLastCount(next.length);
  };
  const toggle = (id: string, on: boolean, range: boolean) => {
    const from = range && anchor.current ? ids.indexOf(anchor.current) : -1;
    const to = ids.indexOf(id);
    const span = from < 0 ? [id] : ids.slice(Math.min(from, to), Math.max(from, to) + 1);
    anchor.current = id;
    pick(on ? [...new Set([...chosen, ...span])] : chosen.filter((x) => !span.includes(x)));
  };
  const clear = () => {
    // The bar is about to go, so do not leave the keyboard on it.
    if (document.activeElement?.closest(".forme-table-bar")) view.current?.focus({ preventScroll: true });
    anchor.current = null;
    setPicked([]);
  };
  const press = (column: DataColumn<Row>) => {
    const first = rows.map((r) => raw(r, column)).find((v) => v != null);
    const biggestFirst = typeof first === "number";
    if (sort?.key !== column.key) setSort({ key: column.key, descending: biggestFirst });
    else setSort(!!sort.descending === biggestFirst ? { key: column.key, descending: !biggestFirst } : null);
  };

  useEffect(() => {
    if (all.current) all.current.indeterminate = count > 0 && count < ids.length;
  });
  useEffect(() => {
    const el = view.current!;
    const look = () => {
      el.toggleAttribute("data-left", el.scrollLeft > 1);
      el.toggleAttribute("data-top", el.scrollTop > 1);
      el.parentElement!.toggleAttribute("data-right", el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    const watch = new ResizeObserver(look);
    watch.observe(el);
    watch.observe(el.firstElementChild!);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      watch.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, []);
  useLayoutEffect(() => {
    const el = view.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, number>();
    for (const row of el.querySelectorAll<HTMLElement>("tr[data-row]")) {
      const id = row.dataset.row!;
      const top = row.offsetTop;
      next.set(id, top);
      const was = tops.current.get(id);
      if (calm || was === top || !tops.current.size) continue;
      if (was === undefined) {
        row.animate({ opacity: [0, 1] }, 250);
        continue;
      }
      // A row caught mid-journey sets off again from where it is.
      const now = was + new DOMMatrix(getComputedStyle(row).transform).m42;
      const edge = row.offsetHeight;
      const from = Math.max(el.scrollTop - edge, Math.min(el.scrollTop + el.clientHeight + edge, now));
      row.getAnimations().forEach((a) => a.cancel());
      // Rows on the way up pass over the ones on the way down.
      const [zIndex, shade] = now > top ? [2, 0.3] : [1, 0];
      row.animate(
        [
          { transform: `translateY(${from - top}px)`, zIndex, boxShadow: `0 8px 16px -8px rgb(0 0 0 / ${shade})` },
          { transform: "none", zIndex, boxShadow: "0 8px 16px -8px rgb(0 0 0 / 0)" },
        ],
        { duration: 360 + Math.min(180, Math.abs(from - top) / 2), easing: "cubic-bezier(0.3, 0.9, 0.25, 1)" },
      );
    }
    tops.current = next;
  });

  const waiting = loading && !rows.length;
  const width = columns.length + (actions ? 1 : 0);
  return (
    <div
      className={`forme-table ${className}`}
      data-picking={count ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !count) return;
        e.preventDefault();
        clear();
      }}
    >
      {actions && (
        <div className="forme-table-bar" role="toolbar" aria-label="Selected rows" inert={!count}>
          <span role="status">
            {count || lastCount}
            <span> selected</span>
          </span>
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                action.onClick(sorted.filter((row) => chosen.includes(rowKey(row))));
                if (!action.keep) clear();
              }}
            >
              {action.label}
            </button>
          ))}
          <button type="button" className="forme-table-clear" aria-label="Clear selection" onClick={clear}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        </div>
      )}
      <div ref={view} className="forme-table-view" tabIndex={0} role="region" aria-label={label} style={{ maxHeight } as CSSProperties}>
        <table aria-label={label} aria-busy={loading || undefined}>
          <thead>
            <tr>
              {actions && (
                <th className="forme-table-check" scope="col">
                  <input
                    ref={all}
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={count > 0 && count === ids.length}
                    disabled={!ids.length}
                    onChange={() => (count === ids.length ? clear() : pick(ids))}
                  />
                </th>
              )}
              {columns.map((column, k) => {
                const mine = sort?.key === column.key;
                return (
                  <th
                    key={column.key}
                    className={k ? undefined : "forme-table-name"}
                    scope="col"
                    data-end={column.align === "end" || undefined}
                    aria-sort={mine ? (sort.descending ? "descending" : "ascending") : undefined}
                  >
                    {column.sort === false ? (
                      <span>{column.label}</span>
                    ) : (
                      <button type="button" tabIndex={count ? -1 : undefined} onClick={() => press(column)}>
                        {column.label}
                        <svg viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M6 10V2M2.8 5.2 6 2l3.2 3.2" />
                        </svg>
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {waiting &&
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i} className="forme-table-ghost">
                  {Array.from({ length: width }, (_, k) => (
                    <td key={k}>
                      <i style={{ width: `${[62, 84, 48, 73, 56][(i + k * 2) % 5]}%` }} />
                    </td>
                  ))}
                </tr>
              ))}
            {!waiting && !sorted.length && (
              <tr>
                <td className="forme-table-empty" colSpan={width}>
                  <div>{empty}</div>
                </td>
              </tr>
            )}
            {sorted.map((row, i) => {
              const on = chosen.includes(ids[i]);
              return (
                <tr key={ids[i]} data-row={ids[i]} data-on={on || undefined}>
                  {actions && (
                    <td className="forme-table-check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${String(row[columns[0].key])}`}
                        checked={on}
                        onChange={(e) => toggle(ids[i], e.target.checked, (e.nativeEvent as MouseEvent).shiftKey)}
                      />
                    </td>
                  )}
                  {columns.map((column, k) => {
                    const content = column.format ? column.format(row) : (row[column.key] as ReactNode);
                    return k ? (
                      <td key={column.key} data-end={column.align === "end" || undefined}>
                        {content}
                      </td>
                    ) : (
                      <th key={column.key} className="forme-table-name" scope="row" data-end={column.align === "end" || undefined}>
                        <span>{content}</span>
                      </th>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
