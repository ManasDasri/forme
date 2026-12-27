"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import "./toast.css";

type Tone = "neutral" | "success" | "error";
interface ToastItem {
  id: number;
  title: ReactNode;
  description?: ReactNode;
  tone: Tone;
  action?: { label: string; onClick: () => void };
  duration: number;
  /** How many times the same message has arrived while it was up. */
  times: number;
  /** Set on the way out: which way it goes. */
  gone?: "down" | "left" | "right";
}
let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const none: ToastItem[] = [];
/**
 * Show a toast from anywhere. Returns its id. Render <Toaster /> once in your app.
 * Send the same message again while it is up and it counts instead of piling up.
 */
export function toast(
  title: ReactNode,
  options: { description?: ReactNode; tone?: Tone; action?: ToastItem["action"]; duration?: number } = {},
) {
  const tone = options.tone ?? "neutral";
  const twin =
    typeof title === "string" && !options.action
      ? items.find((t) => !t.gone && !t.action && t.title === title && t.description === options.description && t.tone === tone)
      : undefined;
  if (twin) {
    items = [...items.filter((t) => t !== twin), { ...twin, times: twin.times + 1 }];
    emit();
    return twin.id;
  }
  const id = nextId++;
  // Something to undo deserves longer than something to read.
  items = [...items, { id, title, duration: options.action ? 7000 : 4000, ...options, tone, times: 1 }].slice(-5);
  emit();
  return id;
}
const leave = (id: number, gone: ToastItem["gone"]) => {
  if (!items.some((t) => t.id === id && !t.gone)) return;
  items = items.map((t) => (t.id === id ? { ...t, gone } : t));
  emit();
  setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 320);
};
toast.dismiss = (id: number) => leave(id, "down");
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));

const marks = {
  neutral: "M12 11v5M12 8v.01",
  success: "m7.500 12.500 3 3 6-6.500",
  error: "M12 7.500v5.500M12 16.300v.01",
};
function ToastCard({ t, depth, z, expanded, y, front, onSize }: { t: ToastItem; depth: number; z: number; expanded: boolean; y: number; front: number; onSize: (id: number, height: number) => void }) {
  const card = useRef<HTMLLIElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; at: number } | null>(null);
  const left = useRef(t.duration);
  const [drag, setDrag] = useState(0);
  const [held, setHeld] = useState(false);
  const still = expanded || held || !!t.gone;
  useEffect(() => {
    left.current = t.duration;
  }, [t.times, t.duration]);
  useEffect(() => {
    if (still) return;
    const began = performance.now();
    const timer = setTimeout(() => toast.dismiss(t.id), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(900, left.current - (performance.now() - began));
    };
  }, [still, t.id, t.times]);
  useLayoutEffect(() => {
    const node = inner.current!;
    const measure = () => onSize(t.id, node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [onSize, t.id]);
  // Don't strand the keyboard on something that is leaving.
  useEffect(() => {
    if (!t.gone || !card.current!.contains(document.activeElement)) return;
    const next = card.current!.parentElement!.querySelector<HTMLElement>("li:not([data-gone]) .forme-toast-close");
    if (next) next.focus();
    else (document.activeElement as HTMLElement).blur();
  }, [t.gone]);
  const drop = (e: React.PointerEvent) => {
    if (!start.current) return;
    const speed = Math.abs(drag) / Math.max(1, e.timeStamp - start.current.at);
    start.current = null;
    setHeld(false);
    if (e.type === "pointerup" && (Math.abs(drag) > 110 || (Math.abs(drag) > 24 && speed > 0.5))) leave(t.id, drag > 0 ? "right" : "left");
    else setDrag(0);
  };
  return (
    <li
      ref={card}
      className="forme-toast"
      data-tone={t.tone}
      data-gone={t.gone}
      data-held={held || undefined}
      data-behind={(!expanded && depth > 0) || undefined}
      data-hidden={(!expanded && depth > 2) || undefined}
      inert={!!t.gone || (!expanded && depth > 2)}
      style={
        {
          "--forme-toast-y": `${-y}px`,
          "--forme-toast-scale": expanded ? 1 : 1 - depth * 0.05,
          "--forme-toast-drag": `${drag}px`,
          "--forme-toast-time": `${t.duration}ms`,
          height: front || undefined,
          zIndex: z,
        } as CSSProperties
      }
      onPointerDown={(e) => {
        if ((e.target as Element).closest("button, a")) return;
        start.current = { x: e.clientX, at: e.timeStamp };
        setHeld(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => start.current && setDrag(e.clientX - start.current.x)}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={(e) => e.key === "Escape" && toast.dismiss(t.id)}
    >
      <div ref={inner} className="forme-toast-inner">
        <svg className="forme-toast-mark" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="12" />
          <path d={marks[t.tone]} pathLength="1" />
        </svg>
        <div className="forme-toast-body">
          <strong>
            {t.title}
            {t.times > 1 && (
              <span key={t.times} className="forme-toast-times">
                ×{t.times}
              </span>
            )}
          </strong>
          {t.description && <p>{t.description}</p>}
        </div>
        {t.action && (
          <button
            type="button"
            className="forme-toast-action"
            onClick={() => {
              t.action!.onClick();
              toast.dismiss(t.id);
            }}
          >
            {t.action.label}
          </button>
        )}
        <button type="button" className="forme-toast-close" aria-label="Dismiss notification" onClick={() => toast.dismiss(t.id)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {/* The ring is the time left. It stops while you are reading. */}
            <circle key={t.times} cx="12" cy="12" r="10.500" pathLength="1" />
            <path d="m8.700 8.700 6.600 6.600M15.300 8.700l-6.600 6.600" />
          </svg>
        </button>
      </div>
    </li>
  );
}
/** The stack. Hover, tap, or press Alt+T to open it and stop the clock; swipe either way to dismiss. */
export function Toaster({ className = "" }: { className?: string }) {
  const list = useSyncExternalStore(subscribe, () => items, () => none);
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [sizes, setSizes] = useState<Record<number, number>>({});
  const onSize = useRef((id: number, height: number) => setSizes((s) => (s[id] === height ? s : { ...s, [id]: height }))).current;
  const here = list.filter((t) => !t.gone);
  const expanded = open && here.length > 0;
  useEffect(() => {
    if (!list.length) setOpen(false);
  }, [list.length]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!e.altKey || e.code !== "KeyT") return;
      const latest = [...root.current!.querySelectorAll<HTMLElement>("li:not([data-gone])")].pop();
      if (!latest) return;
      e.preventDefault();
      latest.querySelector("button")?.focus();
    };
    const away = (e: PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", away);
    };
  }, []);
  const latest = here[here.length - 1];
  const front = latest ? sizes[latest.id] ?? 0 : 0;
  const place = (t: ToastItem) => {
    const i = here.findIndex((h) => h.id >= t.id);
    const ahead = i < 0 ? [] : here.slice(here.indexOf(t) < 0 ? i : i + 1);
    return { depth: ahead.length, y: expanded ? ahead.reduce((sum, h) => sum + (sizes[h.id] ?? 0) + 8, 0) : ahead.length * 11 };
  };
  return (
    <section ref={root} aria-label="Notifications, Alt+T" className={`forme-toaster ${className}`}>
      <p className="forme-toaster-sr" role="status">
        {latest && (
          <span key={`${latest.id}-${latest.times}`}>
            {latest.title}
            {latest.times > 1 && `, ${latest.times} times`}. {latest.description}
          </span>
        )}
      </p>
      <ol
        data-expanded={expanded || undefined}
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement) && setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      >
        {list.map((t, i) => {
          const { depth, y } = place(t);
          return <ToastCard key={t.id} t={t} depth={depth} z={i} y={y} expanded={expanded} front={expanded || depth === 0 ? sizes[t.id] : front} onSize={onSize} />;
        })}
      </ol>
    </section>
  );
}
