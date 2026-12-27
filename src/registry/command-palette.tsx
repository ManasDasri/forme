"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./command-palette.css";

export interface Command {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  onSelect?: () => void;
}
/** Which letters of a label the query hits: a run of letters first, then the initials of its words. Null when neither. */
function hits(label: string, query: string): number[] | null {
  if (!query) return [];
  const text = label.toLowerCase();
  const at = text.indexOf(query);
  if (at >= 0) return [...query].map((_, i) => at + i);
  const starts = [...text].flatMap((c, i) => (c !== " " && (i === 0 || text[i - 1] === " ") ? [i] : []));
  const found: number[] = [];
  for (const letter of query.replace(/\s/g, "")) {
    const next = starts.find((i) => i > (found.at(-1) ?? -1) && text[i] === letter);
    if (next === undefined) return null;
    found.push(next);
  }
  return found;
}
/** A searchable command list. Type part of a name or just its initials; the letters that matched stand out. */
export function CommandPalette({
  commands,
  placeholder = "Type a command",
  emptyText = "No matching commands",
  className = "",
}: {
  commands: Command[];
  placeholder?: string;
  emptyText?: string;
  className?: string;
}) {
  const list = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [ran, setRan] = useState<{ id: string; label: string; turn: number } | null>(null);
  const scroller = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!ran) return;
    const timer = setTimeout(() => setRan(null), 1400);
    return () => clearTimeout(timer);
  }, [ran]);
  const q = query.trim().toLowerCase();
  const results = commands
    .map((command) => ({ command, marks: hits(command.label, q) ?? (command.group?.toLowerCase().includes(q) ? [] : null) }))
    .filter((r): r is { command: Command; marks: number[] } => r.marks !== null);
  const index = Math.min(active, Math.max(0, results.length - 1));
  const move = (next: number) => {
    setActive(next);
    const row = scroller.current?.children[next] as HTMLElement | undefined;
    const box = scroller.current!;
    // Only the list scrolls, never the page around it.
    if (row) box.scrollTop = Math.max(row.offsetTop + row.offsetHeight + 8 - box.clientHeight, Math.min(row.offsetTop - 8, box.scrollTop));
  };
  const run = (command?: Command) => {
    if (!command) return;
    command.onSelect?.();
    setRan((r) => ({ id: command.id, label: command.label, turn: (r?.turn ?? 0) + 1 }));
  };
  const marked = (label: string, marks: number[]): ReactNode =>
    marks.length ? [...label].map((c, i) => (marks.includes(i) ? <b key={i}>{c}</b> : c)) : label;
  return (
    <div className={`forme-command ${className}`}>
      <div className="forme-command-field">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.500" cy="10.500" r="6.500" />
          <path d="m15.500 15.500 5 5" />
        </svg>
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls={list}
          aria-autocomplete="list"
          aria-activedescendant={results.length ? `${list}-${results[index].command.id}` : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            move(0);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape" && query) {
              // The first Escape clears; the next one is free to close your dialog.
              e.preventDefault();
              e.stopPropagation();
              setQuery("");
              move(0);
            }
            if (!results.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              move((index + 1) % results.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              move((index - 1 + results.length) % results.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              run(results[index].command);
            }
          }}
        />
      </div>
      <div className="forme-command-results" style={{ "--forme-command-rows": commands.length } as CSSProperties}>
        <ul id={list} role="listbox" ref={scroller} aria-label="Commands" hidden={!results.length} style={{ "--forme-command-at": index } as CSSProperties}>
          {results.map(({ command: c, marks }, i) => (
            <li
              key={c.id}
              id={`${list}-${c.id}`}
              role="option"
              aria-selected={i === index}
              data-marked={q ? "" : undefined}
              onPointerMove={() => i !== index && setActive(i)}
              onClick={() => run(c)}
            >
              <span>{marked(c.label, marks)}</span>
              {c.group && <small>{c.group}</small>}
              {ran?.id === c.id ? (
                <svg key={ran.turn} className="forme-command-tick" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m5 12.500 4.500 4.500L19 7.500" pathLength="1" />
                </svg>
              ) : (
                c.shortcut && <kbd>{c.shortcut}</kbd>
              )}
            </li>
          ))}
        </ul>
        {!results.length && <p className="forme-command-empty">{emptyText}</p>}
      </div>
      <span className="forme-command-status" role="status">
        {ran ? `Ran ${ran.label}` : q ? `${results.length} ${results.length === 1 ? "command" : "commands"}` : ""}
      </span>
    </div>
  );
}
