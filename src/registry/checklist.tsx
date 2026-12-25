"use client";
import { useState } from "react";
import "./checklist.css";

/** A to-do list where done items get a proper pen stroke through them. */
export function Checklist({
  label,
  items,
  defaultDone = [],
  onChange,
  className = "",
}: {
  label: string;
  items: string[];
  defaultDone?: string[];
  onChange?: (done: string[]) => void;
  className?: string;
}) {
  const [done, setDone] = useState(defaultDone);
  return (
    <fieldset className={`forme-checklist ${className}`}>
      <legend>
        {label}
        <span>
          {done.length} of {items.length}
        </span>
      </legend>
      {items.map((item) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={done.includes(item)}
            onChange={(e) => {
              const next = e.target.checked ? [...done, item] : done.filter((d) => d !== item);
              setDone(next);
              onChange?.(next);
            }}
          />
          <svg viewBox="0 0 26 26" aria-hidden="true">
            <path className="is-box" d="M6.5 3.2c5-.6 9.6-.5 13.700.1 1.500.2 2.5 1.2 2.7 2.700.5 4.300.5 8.9 0 13.7-.2 1.5-1.2 2.6-2.7 2.8-4.500.6-9.200.6-14 0-1.5-.2-2.5-1.2-2.7-2.7-.6-4.6-.6-9.2 0-13.900.2-1.5 1.5-2.5 3-2.7Z" />
            <path className="is-tick" pathLength={1} d="M7 13.5c1.7 1.3 3 2.8 4 4.7C13.7 13 17 8.5 23.5 3.5" />
          </svg>
          <span>
            {item}
            <svg className="forme-checklist-stroke" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength={1} d="M1 7C30 3 52 9 84 5.5S142 7.5 199 4" />
            </svg>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
