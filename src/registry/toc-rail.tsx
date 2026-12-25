"use client";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import "./toc-rail.css";

export interface TocItem {
  /** The id of the section on the page. */
  id: string;
  label: string;
  /** 1 for a main section, 2 for one inside it. */
  level?: 1 | 2;
}
/** A page outline drawn as short lines. Reach for it and the names appear; the current section stays marked. */
export function TocRail({
  items,
  label = "On this page",
  active,
  onSelect,
  className = "",
}: {
  items: TocItem[];
  label?: string;
  /** Set this to control the current section yourself. Otherwise it follows the scroll. */
  active?: string;
  onSelect?: (id: string) => void;
  className?: string;
}) {
  const [own, setOwn] = useState(items[0]?.id);
  const ids = items.map((i) => i.id).join("|");
  useEffect(() => {
    if (active !== undefined) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setOwn(top.target.id);
      },
      { rootMargin: "-10% 0px -70% 0px" },
    );
    for (const id of ids.split("|")) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [ids, active]);
  const current = active ?? own;
  return (
    <nav aria-label={label} className={`forme-toc ${className}`}>
      {items.map((item, i) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={item.id === current ? "location" : undefined}
          data-level={item.level ?? 1}
          style={{ "--forme-toc-i": i } as CSSProperties}
          onClick={(e) => {
            if (!onSelect) return;
            e.preventDefault();
            onSelect(item.id);
          }}
        >
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
}
