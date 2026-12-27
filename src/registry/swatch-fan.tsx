"use client";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import "./swatch-fan.css";

export interface Swatch {
  name: string;
  color: string;
}
/** A paint deck fanned in your hand. Pick a card and it slides up out of the deck. */
export function SwatchFan({
  label,
  swatches,
  defaultValue,
  onChange,
  name,
  className = "",
}: {
  label: string;
  swatches: Swatch[];
  defaultValue?: string;
  onChange?: (swatch: Swatch) => void;
  name?: string;
  className?: string;
}) {
  const group = useId();
  const [picked, setPicked] = useState(defaultValue ?? swatches[0]?.name);
  const middle = (swatches.length - 1) / 2;
  const spread = Math.min(15, 96 / Math.max(1, swatches.length - 1));
  return (
    <fieldset className={`forme-fan ${className}`}>
      <legend>{label}</legend>
      <div>
        {swatches.map((swatch, i) => (
          <label
            key={swatch.name}
            data-on={swatch.name === picked || undefined}
            style={{ "--forme-fan-color": swatch.color, "--forme-fan-turn": `${(i - middle) * spread}deg` } as CSSProperties}
          >
            <input
              type="radio"
              name={name || group}
              value={swatch.name}
              checked={swatch.name === picked}
              onChange={() => {
                setPicked(swatch.name);
                onChange?.(swatch);
              }}
            />
            <span>{swatch.name}</span>
          </label>
        ))}
      </div>
      <p key={picked} aria-hidden="true">
        {picked}
      </p>
    </fieldset>
  );
}
