"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./radio-cards.css";

export interface RadioCard {
  value: string;
  title: string;
  description?: string;
  /** A price, a time, a size: the thing people compare. */
  meta?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

/** Real radio buttons with room to explain themselves. One frame travels to whichever card is chosen. */
export function RadioCards({
  label,
  options,
  value,
  defaultValue = "",
  onChange,
  name,
  required,
  className = "",
}: {
  label: string;
  options: RadioCard[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  required?: boolean;
  className?: string;
}) {
  const id = useId();
  const cards = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;

  // Travel only when the choice changes. When the layout changes, the frame is simply already there.
  const place = (travel: boolean) => {
    const card = cards.current!.querySelector<HTMLElement>("label:has(:checked)");
    const el = frame.current!;
    if (!card) return void delete el.dataset.on;
    el.style.transition = travel && el.dataset.on !== undefined ? "" : "none";
    el.style.transform = `translate(${card.offsetLeft}px, ${card.offsetTop}px)`;
    el.style.width = `${card.offsetWidth}px`;
    el.style.height = `${card.offsetHeight}px`;
    el.dataset.on = "";
  };
  useLayoutEffect(() => place(true), [current]);
  // A layout effect, so it is disconnected before the elements it reads are gone.
  useLayoutEffect(() => {
    const el = cards.current!;
    let width = el.offsetWidth;
    let height = el.offsetHeight;
    const watch = new ResizeObserver(() => {
      if (el.offsetWidth === width && el.offsetHeight === height) return;
      width = el.offsetWidth;
      height = el.offsetHeight;
      place(false);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const form = cards.current?.querySelector("input")?.form;
    const reset = () => setOwn(defaultValue);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  return (
    <fieldset className={`forme-radios ${className}`}>
      <legend>{label}</legend>
      <div ref={cards} className="forme-radios-cards" style={{ "--forme-radios-count": options.length } as CSSProperties}>
        {options.map((option, i) => (
          <label key={option.value} data-disabled={option.disabled || undefined}>
            <input
              type="radio"
              name={name ?? id}
              value={option.value}
              checked={option.value === current}
              disabled={option.disabled}
              required={required}
              aria-labelledby={`${id}-${i}-title${option.meta ? ` ${id}-${i}-meta` : ""}`}
              aria-describedby={option.description ? `${id}-${i}-text` : undefined}
              onChange={() => {
                setOwn(option.value);
                onChange?.(option.value);
              }}
            />
            {option.icon && <span className="forme-radios-icon">{option.icon}</span>}
            <span className="forme-radios-text">
              <strong id={`${id}-${i}-title`}>{option.title}</strong>
              {option.description && <span id={`${id}-${i}-text`}>{option.description}</span>}
            </span>
            {option.meta && (
              <span id={`${id}-${i}-meta`} className="forme-radios-meta">
                {option.meta}
              </span>
            )}
          </label>
        ))}
        <div ref={frame} className="forme-radios-frame" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="m6.5 12.5 3.7 3.7 7.3-8" />
          </svg>
        </div>
      </div>
    </fieldset>
  );
}
