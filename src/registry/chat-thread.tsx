"use client";
import type { KeyboardEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import "./chat-thread.css";

export interface ChatMessage {
  /** Keep it the same from sending to read, or the bubble arrives twice. */
  id: string;
  from: string;
  text: string;
  /** Ready to show, such as "9:41". Messages in a row with the same sender and time share one label. */
  time?: string;
  /** "Today", "Monday". A heading appears wherever it changes. */
  day?: string;
  /** For your own messages. Only the last one shows it, and any that failed. */
  status?: "sending" | "sent" | "delivered" | "read" | "failed";
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const words = { sending: "Sending", sent: "Sent", delivered: "Delivered", read: "Read" };
const dots = (
  <span className="forme-chat-dots" aria-hidden="true">
    <i />
    <i />
    <i />
  </span>
);

/** A conversation. The typing dots open up into the message they were promising. */
export function ChatThread({
  label,
  me,
  messages,
  typing,
  onSend,
  onRetry,
  header,
  placeholder = "Message",
  className = "",
}: {
  label: string;
  /** Which `from` is the reader. */
  me: string;
  messages: ChatMessage[];
  /** Who is typing. Clear it in the same update that adds their message. */
  typing?: string;
  /** Adds the box to write in. */
  onSend?: (text: string) => void;
  onRetry?: (id: string) => void;
  header?: ReactNode;
  placeholder?: string;
  className?: string;
}) {
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const shift = useRef<Animation>(undefined);
  const known = useRef(new Set(messages.flatMap((m) => [m.id, m.status === "failed" ? `${m.id} failed` : ""])));
  const atEnd = useRef(true);
  const top = useRef<number>(undefined);
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState("");
  const [unseen, setUnseen] = useState({ count: 0, on: false });
  const [past, setPast] = useState({ messages, typing, bubble: typing, entry: {} as Record<string, string> });

  if (messages !== past.messages || typing !== past.typing) {
    let bubble = past.bubble;
    const entry = { ...past.entry };
    for (const m of messages) {
      if (past.messages.some((o) => o.id === m.id)) continue;
      entry[m.id] = m.from === me ? "sent" : m.from === bubble ? "opened" : "came";
      if (m.from === bubble) bubble = undefined;
    }
    setPast({ messages, typing, bubble: typing ?? bubble, entry });
  }

  const place = () => list.current!.offsetTop - view.current!.scrollTop;
  // Measured from the layout, because a list that is still sliding makes scrollHeight too tall.
  const below = () => place() + list.current!.offsetHeight + 10 - view.current!.clientHeight;
  const toEnd = () => (view.current!.scrollTop += Math.max(0, below()));
  useLayoutEffect(() => {
    const fresh = messages.filter((m) => !known.current.has(m.id));
    for (const m of fresh) known.current.add(m.id);
    const theirs = fresh.filter((m) => m.from !== me);
    if (theirs.length) setSaid(theirs.map((m) => `${m.from}: ${m.text}`).join(". "));
    for (const m of messages) {
      const key = `${m.id} failed`;
      if (m.status !== "failed") known.current.delete(key);
      else if (!known.current.has(key)) {
        known.current.add(key);
        setSaid(`Not sent: ${m.text}`);
      }
    }
    if (theirs.length < fresh.length) atEnd.current = true;
    if (!atEnd.current) {
      if (theirs.length) setUnseen((u) => ({ count: (u.on ? u.count : 0) + theirs.length, on: true }));
      return;
    }
    // The list slides from where it was, even if it was still sliding.
    const first = top.current === undefined;
    const was = (top.current ?? 0) + new DOMMatrix(getComputedStyle(list.current!).transform).m42;
    toEnd();
    const from = was - (top.current = place());
    shift.current?.cancel();
    if (!first && Math.abs(from) > 1 && !calm()) shift.current = list.current!.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)" });
  }, [messages, past.bubble, me]);
  // A layout effect, so it is disconnected before the elements it reads are gone.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      if (atEnd.current) toEnd();
      top.current = place();
    });
    observer.observe(view.current!);
    return () => observer.disconnect();
  }, []);

  const send = () => {
    if (!draft.trim()) return;
    onSend!(draft.trim());
    setDraft("");
  };
  const crowd = new Set(messages.map((m) => m.from).filter((f) => f !== me)).size > 1;
  const lastMine = messages.at(-1)?.from === me ? messages.at(-1) : undefined;
  return (
    <section aria-label={label} className={`forme-chat ${className}`}>
      {header && <header>{header}</header>}
      <div
        ref={view}
        className="forme-chat-view"
        role="group"
        aria-label="Messages"
        tabIndex={0}
        onScroll={() => {
          atEnd.current = below() < 32;
          top.current = place();
          if (atEnd.current) setUnseen((u) => (u.on ? { ...u, on: false } : u));
        }}
      >
        <ol ref={list}>
          {messages.map((m, i) => {
            const mine = m.from === me;
            const near = (o?: ChatMessage) => !!o && o.from === m.from && o.time === m.time && o.day === m.day;
            const joins = near(messages[i - 1]);
            const last = !near(messages[i + 1]);
            const failed = m.status === "failed";
            const state = m === lastMine && m.status && !failed ? words[m.status as keyof typeof words] : "";
            return (
              <li key={m.id} data-mine={mine || undefined} data-joins={joins || undefined} data-last={last || undefined} data-failed={failed || undefined} data-entry={past.entry[m.id]}>
                {m.day && m.day !== messages[i - 1]?.day && <h3>{m.day}</h3>}
                {!joins && <span className={crowd && !mine ? "forme-chat-name" : "forme-chat-sr"}>{m.from}</span>}
                <p>
                  {past.entry[m.id] === "opened" && dots}
                  <span>{m.text}</span>
                </p>
                {failed ? (
                  <button type="button" onClick={() => onRetry?.(m.id)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 12a7 7 0 1 1-2.300-5.200L19 9M19 4.500V9h-4.500" />
                    </svg>
                    Not sent. Try again
                  </button>
                ) : (
                  last &&
                  (m.time || state) && (
                    <small>
                      {m.time && <span>{m.time}</span>}
                      {state && <b key={state}>{state}</b>}
                    </small>
                  )
                )}
              </li>
            );
          })}
          {past.bubble && (
            <li key={`typing-${messages.length}`} data-typing data-gone={!typing || undefined} data-joins={messages.at(-1)?.from === past.bubble || undefined} onAnimationEnd={(e) => e.animationName === "forme-chat-out" && setPast((p) => (p.typing ? p : { ...p, bubble: undefined }))}>
              <p>
                {dots}
                <span className="forme-chat-sr">{past.bubble} is typing</span>
              </p>
            </li>
          )}
        </ol>
      </div>
      <div className="forme-chat-foot">
        <button
          type="button"
          className="forme-chat-jump"
          data-on={unseen.on || undefined}
          inert={!unseen.on}
          onClick={() => {
            view.current!.scrollTo({ top: view.current!.scrollHeight, behavior: calm() ? "auto" : "smooth" });
            view.current!.focus({ preventScroll: true });
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
          {unseen.count === 1 ? "1 new message" : `${unseen.count} new messages`}
        </button>
        {onSend && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <textarea
              rows={1}
              aria-label={placeholder}
              placeholder={placeholder}
              value={draft}
              enterKeyHint="send"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e: KeyboardEvent) => {
                // Enter also picks a word in Japanese, Chinese and Korean input. 229 is Safari's way of saying so.
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
                e.preventDefault();
                send();
              }}
            />
            <button type="submit" aria-label="Send" aria-disabled={!draft.trim()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </form>
        )}
      </div>
      <span className="forme-chat-sr" role="status">
        {said}
      </span>
    </section>
  );
}
