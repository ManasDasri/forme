"use client";
import type { ClipboardEvent, CSSProperties, KeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./prompt-box.css";

export interface Prompt {
  text: string;
  files: File[];
  mode?: string;
}
export interface PromptSuggestion {
  label: string;
  /** Put the parts to fill in inside square brackets: "Write a polite no to [who]". */
  text: string;
}
export interface PromptMode {
  value: string;
  label?: string;
  note?: string;
}
interface Sheet {
  id: number;
  file: File;
  url?: string;
}

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
/** Browsers check accept in the file window but not on paste or drop. */
const fits = (file: File, accept: string) =>
  !accept ||
  accept.split(",").some((rule) => {
    const want = rule.trim().toLowerCase();
    return want.startsWith(".") ? file.name.toLowerCase().endsWith(want) : want.endsWith("/*") ? file.type.startsWith(want.slice(0, -1)) : file.type === want;
  });
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** The box you write to an AI in. Suggestions arrive with blanks, and it walks you through them. */
export function PromptBox({
  label = "Your message",
  placeholder = "Ask for anything",
  value,
  defaultValue = "",
  onChange,
  onSend,
  onStop,
  busy,
  suggestions = [],
  modes = [],
  mode,
  defaultMode = modes[0]?.value,
  onModeChange,
  files = true,
  accept = "",
  className = "",
}: {
  label?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (text: string) => void;
  /** Return a promise that lasts as long as the answer. If it rejects, the draft comes back. */
  onSend: (prompt: Prompt) => void | Promise<unknown>;
  onStop?: () => void;
  /** Only needed when onSend does not return a promise. */
  busy?: boolean;
  suggestions?: PromptSuggestion[];
  modes?: PromptMode[];
  mode?: string;
  defaultMode?: string;
  onModeChange?: (mode: string) => void;
  /** Set to false to take text only. */
  files?: boolean;
  /** As on a file input: "image/*,.pdf". */
  accept?: string;
  className?: string;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const area = useRef<HTMLTextAreaElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const tray = useRef<HTMLUListElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const aim = useRef<[number, number] | null>(null);
  const depth = useRef(0);
  const made = useRef(0);
  const [own, setOwn] = useState(defaultValue);
  const [ownMode, setOwnMode] = useState(defaultMode);
  const [pending, setPending] = useState(false);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [blanks, setBlanks] = useState<string[]>([]);
  const [caret, setCaret] = useState([0, 0]);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const [warned, setWarned] = useState(false);
  const text = value ?? own;
  const chosen = mode ?? ownMode;
  const working = busy ?? pending;
  const live = useRef({ text, sheets });
  useEffect(() => {
    live.current = { text, sheets };
  });
  useEffect(() => () => live.current.sheets.forEach((s) => s.url && URL.revokeObjectURL(s.url)), []);

  const write = (next: string) => {
    setOwn(next);
    setNote("");
    setWarned(false);
    onChange?.(next);
  };
  // Blanks still waiting, in the order they appear.
  const open = blanks.flatMap((b) => (text.includes(b) ? [{ b, from: text.indexOf(b), to: text.indexOf(b) + b.length }] : [])).sort((a, b) => a.from - b.from);
  const next = open.find((o) => o.from >= caret[1]) ?? open.find((o) => o.from !== caret[0] || o.to !== caret[1]);
  const select = (from: number, to: number) => {
    area.current!.focus();
    area.current!.setSelectionRange(from, to);
    setCaret([from, to]);
  };
  useLayoutEffect(() => {
    if (aim.current) select(...aim.current);
    aim.current = null;
  }, [text]);

  const take = (list: FileList | null) => {
    if (!files || !list?.length) return;
    const all = [...list];
    const good = all.filter((f) => fits(f, accept));
    const bad = all.find((f) => !good.includes(f));
    setNote(bad ? `${bad.name} is not a kind of file this takes` : "");
    setSheets([...sheets, ...good.map((file) => ({ id: made.current++, file, url: /^image\/(?!svg)/.test(file.type) ? URL.createObjectURL(file) : undefined }))]);
  };
  const drop = (sheet: Sheet, at: number) => {
    if (sheet.url) URL.revokeObjectURL(sheet.url);
    setSheets(sheets.filter((s) => s !== sheet));
    const buttons = tray.current!.querySelectorAll("button");
    (buttons[at + 1] ?? buttons[at - 1] ?? area.current)?.focus();
  };
  const send = async () => {
    if (working || !(text.trim() || sheets.length)) return;
    if (open.length && !warned) {
      select(open[0].from, open[0].to);
      return setWarned(true);
    }
    const sent = { text, sheets, blanks };
    write("");
    setSheets([]);
    setBlanks([]);
    setPending(true);
    area.current!.focus();
    try {
      await onSend({ text: text.trim(), files: sheets.map((s) => s.file), mode: chosen });
      sent.sheets.forEach((s) => s.url && URL.revokeObjectURL(s.url));
    } catch {
      // Whatever was typed meanwhile stays, after the draft that came back.
      write([sent.text, live.current.text].filter(Boolean).join("\n\n"));
      setSheets([...sent.sheets, ...live.current.sheets]);
      setBlanks(sent.blanks);
      setNote("That did not go through. Your draft is still here.");
    }
    setPending(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter also picks a word in Japanese, Chinese and Korean input. 229 is Safari's way of saying so.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    } else if (e.key === "Escape" && working && onStop) {
      e.preventDefault();
      onStop();
    } else if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.ctrlKey) {
      // Only forwards, so the last blank lets Tab carry on out of the box.
      const ahead = open.find((o) => o.from >= e.currentTarget.selectionEnd);
      if (!ahead) return;
      e.preventDefault();
      select(ahead.from, ahead.to);
    }
  };

  const paper: ReactNode[] = [];
  let read = 0;
  for (const o of open) {
    paper.push(text.slice(read, o.from), <mark key={o.b}>{o.b}</mark>);
    read = o.to;
  }
  paper.push(text.slice(read));
  const current = modes.find((m) => m.value === chosen);
  const empty = !text && !sheets.length;
  const foot = note ? "note" : open.length ? "blank" : working ? "busy" : "ideas";
  return (
    <div className={`forme-prompt ${className}`}>
      <form
        className="forme-prompt-box"
        data-over={over || undefined}
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        onDragEnter={(e) => {
          if (!files || !e.dataTransfer.types.includes("Files")) return;
          depth.current++;
          setOver(true);
        }}
        onDragLeave={() => {
          if (over && --depth.current < 1) setOver(false);
        }}
        onDragOver={(e) => files && e.dataTransfer.types.includes("Files") && e.preventDefault()}
        onDrop={(e) => {
          depth.current = 0;
          setOver(false);
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          take(e.dataTransfer.files);
        }}
      >
        {sheets.length > 0 && (
          <ul ref={tray} aria-label="Attached files">
            {sheets.map((s, i) => (
              <li key={s.id} data-image={s.url ? "" : undefined}>
                {s.url ? (
                  <img src={s.url} alt={s.file.name} />
                ) : (
                  <span>
                    <b>{s.file.name}</b>
                    <small>{size(s.file.size)}</small>
                  </span>
                )}
                <button type="button" aria-label={`Remove ${s.file.name}`} onClick={() => drop(s, i)}>
                  {icon("M7 7l10 10M17 7 7 17")}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="forme-prompt-scroll" onClick={() => area.current!.focus()}>
          <div className="forme-prompt-paper">
            <div aria-hidden="true">{paper}{"\n"}</div>
            <textarea
              ref={area}
              rows={1}
              aria-label={label}
              aria-describedby={`${id}-foot`}
              placeholder={placeholder}
              enterKeyHint="send"
              value={text}
              onChange={(e) => write(e.target.value)}
              onSelect={(e) => setCaret([e.currentTarget.selectionStart, e.currentTarget.selectionEnd])}
              onKeyDown={onKeyDown}
              onPaste={(e: ClipboardEvent) => {
                // A copied table carries a picture of itself as well. The words win.
                if (!e.clipboardData.files.length || e.clipboardData.types.includes("text/plain")) return;
                e.preventDefault();
                take(e.clipboardData.files);
              }}
            />
          </div>
        </div>
        <div className="forme-prompt-tools">
          {files && (
            <button type="button" className="forme-prompt-tool" aria-label="Attach files" onClick={() => chooser.current!.click()}>
              {icon("M12 5v14M5 12h14")}
            </button>
          )}
          {modes.length > 0 && (
            <button type="button" className="forme-prompt-tool forme-prompt-mode" popoverTarget={`${id}-modes`} aria-label={`Mode: ${current?.label ?? chosen}`} style={{ anchorName: `--${id}` } as CSSProperties}>
              <span>{current?.label ?? chosen}</span>
              {icon("M7 10l5 5 5-5")}
            </button>
          )}
          <button type={working ? "button" : "submit"} className="forme-prompt-send" data-busy={working || undefined} aria-label={working ? "Stop" : "Send"} aria-disabled={working ? !onStop : empty} onClick={working ? onStop : undefined}>
            {icon("M12 19V5M6 11l6-6 6 6")}
            <i />
          </button>
        </div>
        <p className="forme-prompt-drop" aria-hidden="true">
          Drop to attach
        </p>
        {files && (
          <input
            ref={chooser}
            type="file"
            hidden
            multiple
            accept={accept || undefined}
            onChange={(e) => {
              take(e.target.files);
              e.target.value = "";
              area.current!.focus();
            }}
          />
        )}
      </form>
      {modes.length > 0 && (
        <div
          ref={menu}
          id={`${id}-modes`}
          popover="auto"
          className="forme-prompt-modes"
          role="radiogroup"
          aria-label="Mode"
          style={{ positionAnchor: `--${id}` } as CSSProperties}
          onToggle={(e) => e.newState === "open" && menu.current!.querySelector<HTMLElement>("input:checked")?.focus()}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), menu.current!.hidePopover())}
          // Arrow keys click the radios too, and those should leave the menu open.
          onClick={(e) => e.detail > 0 && menu.current!.hidePopover()}
        >
          {modes.map((m) => (
            <label key={m.value}>
              <input
                type="radio"
                name={`${id}-mode`}
                checked={m.value === chosen}
                onChange={() => {
                  setOwnMode(m.value);
                  onModeChange?.(m.value);
                }}
              />
              <span>
                <b>{m.label ?? m.value}</b>
                {m.note}
              </span>
              {icon("M5 12.500l4.500 4.500L19 7.500")}
            </label>
          ))}
        </div>
      )}
      <div className="forme-prompt-foot" id={`${id}-foot`} role="status" data-show={foot}>
        {foot === "note" && <p>{note}</p>}
        {foot === "blank" && next && (
          <button type="button" onClick={() => select(next.from, next.to)}>
            {warned ? "Still blank" : "Next"}: {next.b.slice(1, -1)}
            <kbd aria-hidden="true">Tab</kbd>
          </button>
        )}
        {foot === "blank" && !next && <p>{warned ? "Still blank. Enter sends it anyway" : "Type over the blank"}</p>}
        {foot === "busy" && onStop && <p className="forme-prompt-esc">Esc stops the answer</p>}
      </div>
      {suggestions.length > 0 && (
        <div className="forme-prompt-ideas" role="group" aria-label="Suggestions" data-show={(foot === "ideas" && empty) || undefined} inert={!(foot === "ideas" && empty)}>
          {suggestions.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                const found = [...new Set(s.text.match(/\[[^\]\n]+\]/g) ?? [])];
                const from = found.length ? s.text.indexOf(found[0]) : s.text.length;
                aim.current = [from, from + (found[0]?.length ?? 0)];
                // Focus inside the press itself, or phones keep the keyboard down.
                area.current!.focus();
                write(s.text);
                setBlanks(found);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
