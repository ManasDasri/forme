"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./product-card.css";

export interface ProductColor {
  name: string;
  color: string;
  /** Labels of the sizes that have run out in this color. */
  soldOut?: string[];
  /** A photo of this color, if a tinted drawing will not do. */
  picture?: ReactNode;
}
export interface ProductSize {
  /** Short, for the button: "M". */
  label: string;
  /** In full: "350 ml". */
  name?: string;
}
/** Pick a color and a size, and add it in place. If your size ran out, it offers the color that still has it. */
export function ProductCard({
  name,
  price,
  picture,
  colors,
  sizes,
  max = 9,
  defaultSaved = false,
  onBag,
  onSave,
  className = "",
}: {
  name: string;
  price: string;
  /** An <img>, or an SVG that paints with var(--forme-product-color) and so changes with the swatch. */
  picture?: ReactNode;
  colors: ProductColor[];
  sizes: ProductSize[];
  max?: number;
  defaultSaved?: boolean;
  /** Runs when the amount of the shown color and size changes. 0 takes it out. */
  onBag?: (item: { color: string; size: string; quantity: number }) => void;
  onSave?: (saved: boolean) => void;
  className?: string;
}) {
  const id = useId();
  const [c, setColor] = useState(0);
  const [s, setSize] = useState(() => Math.max(0, sizes.findIndex((z) => !colors[0]?.soldOut?.includes(z.label))));
  const [bag, setBag] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState(defaultSaved);
  const buy = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const color = colors[c];
  const size = sizes[s];
  const key = `${c}/${s}`;
  const quantity = bag[key] ?? 0;
  const gone = (at: ProductColor, z = size) => !!at.soldOut?.includes(z.label);
  const out = gone(color);
  const elsewhere = out ? colors.findIndex((x) => !gone(x)) : -1;
  const set = (next: number) => {
    // The pressed button is about to give way to the other face.
    moveFocus.current = !next !== !quantity;
    setBag({ ...bag, [key]: next });
    onBag?.({ color: color.name, size: size.label, quantity: next });
  };
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    buy.current?.querySelector<HTMLElement>(quantity ? ".forme-product-count button:last-child" : ".forme-product-add")?.focus({ preventScroll: true });
  }, [quantity]);
  return (
    <article className={`forme-product ${className}`} aria-label={name} style={{ "--forme-product-color": color.color, "--forme-product-size": s } as CSSProperties}>
      <div className="forme-product-picture">
        {color.picture ?? picture}
        <button
          type="button"
          className="forme-product-save"
          aria-label={`Save ${name}`}
          aria-pressed={saved}
          onClick={() => {
            setSaved(!saved);
            onSave?.(!saved);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20.3C6.8 16.6 3.5 13.5 3.5 9.6 3.5 6.9 5.6 5 8 5c1.6 0 3.1.8 4 2.2C12.9 5.8 14.4 5 16 5c2.4 0 4.5 1.9 4.5 4.6 0 3.9-3.3 7-8.5 10.7Z" />
          </svg>
        </button>
      </div>
      <div className="forme-product-title">
        <strong>{name}</strong>
        <span>{price}</span>
      </div>
      <p>
        {color.name}, {size.name ?? size.label}
        <span role="status">
          {out && (
            <>
              . <b>Sold out</b>
            </>
          )}
        </span>
      </p>
      <div className="forme-product-options">
        <fieldset>
          <legend>Color</legend>
          {colors.map((x, i) => (
            <label key={x.name} className="forme-product-swatch" style={{ "--forme-product-dot": x.color } as CSSProperties}>
              <input type="radio" name={`${id}-color`} aria-label={x.name} checked={i === c} onChange={() => setColor(i)} />
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Size</legend>
          {sizes.map((z, i) => (
            <label key={z.label} className="forme-product-size" data-out={gone(color, z) || undefined}>
              <input type="radio" name={`${id}-size`} aria-label={`${z.name ?? z.label}${gone(color, z) ? ", sold out" : ""}`} checked={i === s} onChange={() => setSize(i)} />
              <span aria-hidden="true">{z.label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div ref={buy} className="forme-product-buy" data-count={quantity > 0 || undefined} data-out={(out && elsewhere < 0) || undefined}>
        <button
          type="button"
          className="forme-product-add"
          inert={quantity > 0}
          aria-disabled={(out && elsewhere < 0) || undefined}
          onClick={() => {
            if (!out) set(1);
            else if (elsewhere >= 0) setColor(elsewhere);
          }}
        >
          {!out ? (
            "Add to bag"
          ) : elsewhere < 0 ? (
            "Sold out"
          ) : (
            <>
              <i style={{ background: colors[elsewhere].color }} /> Get it in {colors[elsewhere].name}
            </>
          )}
        </button>
        <div className="forme-product-count" role="group" aria-label="In your bag" inert={!quantity}>
          <button type="button" aria-label={quantity === 1 ? "Take out of bag" : "One fewer"} onClick={() => set(quantity - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 12h12" />
            </svg>
          </button>
          <span role="status">
            <b key={quantity}>{quantity || 1}</b> in bag
          </span>
          <button type="button" aria-label="One more" aria-disabled={quantity >= max || undefined} onClick={() => quantity < max && set(quantity + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 6v12M6 12h12" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
