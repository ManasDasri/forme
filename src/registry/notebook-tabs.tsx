"use client";
import type { CSSProperties, ReactNode } from "react";
import { useId, useRef, useState } from "react";
import "./notebook-tabs.css";

export interface NotebookTab {
  id: string;
  label: string;
  content: ReactNode;
  color?: string;
}
const inks = ["#f2be3e", "#ef7d5a", "#7fb8e6", "#7cc08d", "#c79be0"];
/** Index dividers along the top of a page. The one you pick comes forward with its sheet. */
export function NotebookTabs({ tabs, label = "Sections", defaultId, className = "" }: { tabs: NotebookTab[]; label?: string; defaultId?: string; className?: string }) {
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(defaultId ?? tabs[0]?.id);
  const index = Math.max(0, tabs.findIndex((t) => t.id === active));
  const tab = tabs[index];
  if (!tab) return null;
  const colorOf = (i: number) => tabs[i].color ?? inks[i % inks.length];
  return (
    <div className={`forme-notebook ${className}`} style={{ "--forme-notebook": colorOf(index) } as CSSProperties}>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => {
          const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          const to = (next + tabs.length) % tabs.length;
          setActive(tabs[to].id);
          (list.current!.children[to] as HTMLElement).focus();
        }}
      >
        {tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${base}-${t.id}`}
            aria-selected={i === index}
            aria-controls={`${base}-panel`}
            tabIndex={i === index ? 0 : -1}
            style={{ "--forme-notebook-tab": colorOf(i), zIndex: i === index ? tabs.length + 1 : tabs.length - i } as CSSProperties}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${tab.id}`} tabIndex={0}>
        <div key={tab.id}>{tab.content}</div>
      </div>
    </div>
  );
}
