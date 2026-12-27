"use client";
import { useId, useLayoutEffect, useRef, useState } from "react";
import "./payment-card.css";

const network = (n: string) => (/^4/.test(n) ? "Visa" : /^(5[1-5]|2[2-7])/.test(n) ? "Mastercard" : /^3[47]/.test(n) ? "Amex" : "");
/** The Luhn checksum every card number carries. It catches typos, not fraud. */
export function validCardNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13) return false;
  const sum = [...digits].reverse().reduce((total, d, i) => {
    const n = Number(d) * (i % 2 ? 2 : 1);
    return total + (n > 9 ? n - 9 : n);
  }, 0);
  return sum % 10 === 0;
}
export interface PaymentCardValue {
  number: string;
  name: string;
  expiry: string;
  cvc: string;
}
/** Card fields under a live card. It fills in as you type and flips for the security code. */
export function PaymentCard({ onChange, className = "" }: { onChange?: (value: PaymentCardValue) => void; className?: string }) {
  const id = useId();
  const [card, setCard] = useState<PaymentCardValue>({ number: "", name: "", expiry: "", cvc: "" });
  const [back, setBack] = useState(false);
  const [left, setLeft] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  // The spaces are ours, so after a digit is changed mid-number, put the caret back by counting digits.
  useLayoutEffect(() => {
    const node = field.current!;
    if (caret.current === null || document.activeElement !== node) return;
    let at = 0;
    for (let seen = 0; at < node.value.length && seen < caret.current; at++) if (node.value[at] !== " ") seen++;
    caret.current = null;
    node.setSelectionRange(at, at);
  });
  const digits = card.number.replace(/\D/g, "");
  const brand = network(digits);
  const amex = brand === "Amex";
  const group = (n: string) => (amex ? [n.slice(0, 4), n.slice(4, 10), n.slice(10, 15)] : [n.slice(0, 4), n.slice(4, 8), n.slice(8, 12), n.slice(12, 16)]);
  const set = (part: Partial<PaymentCardValue>) => {
    const next = { ...card, ...part };
    setCard(next);
    onChange?.(next);
  };
  const wrong = left && digits.length > 0 && !validCardNumber(digits);
  const shown = group(digits.padEnd(amex ? 15 : 16, "•"));
  return (
    <div className={`forme-pay ${className}`}>
      <div className="forme-pay-card" data-back={back || undefined} data-brand={brand || undefined} aria-hidden="true">
        <div className="forme-pay-face">
          <i className="forme-pay-chip" />
          <b>{brand}</b>
          <p>
            {shown.map((part, i) => (
              <span key={i}>{part}</span>
            ))}
          </p>
          <footer>
            <span>{card.name || "Your name"}</span>
            <span>{card.expiry || "MM/YY"}</span>
          </footer>
        </div>
        <div className="forme-pay-face is-back">
          <i className="forme-pay-stripe" />
          <span className="forme-pay-cvc">{card.cvc || "•••"}</span>
        </div>
      </div>
      <div className="forme-pay-fields">
        <label>
          Card number
          <input
            ref={field}
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 1234 1234 1234"
            aria-invalid={wrong}
            aria-describedby={wrong ? `${id}-error` : undefined}
            value={group(digits).filter(Boolean).join(" ")}
            onBlur={() => setLeft(true)}
            onChange={(e) => {
              setLeft(false);
              const next = e.target.value.replace(/\D/g, "");
              caret.current = e.target.value.slice(0, e.target.selectionStart ?? undefined).replace(/\D/g, "").length;
              set({ number: next.slice(0, network(next) === "Amex" ? 15 : 16) });
            }}
          />
        </label>
        {wrong && (
          <p id={`${id}-error`} role="alert">
            Check the card number. A digit looks wrong.
          </p>
        )}
        <label>
          Name on card
          <input autoComplete="cc-name" placeholder="Ada Lovelace" value={card.name} onChange={(e) => set({ name: e.target.value.slice(0, 26) })} />
        </label>
        <label>
          Expires
          <input
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            value={card.expiry}
            onChange={(e) => {
              const n = e.target.value.replace(/\D/g, "").slice(0, 4);
              set({ expiry: n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n });
            }}
          />
        </label>
        <label>
          Security code
          <input
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={amex ? "1234" : "123"}
            value={card.cvc}
            onFocus={() => setBack(true)}
            onBlur={() => setBack(false)}
            onChange={(e) => set({ cvc: e.target.value.replace(/\D/g, "").slice(0, amex ? 4 : 3) })}
          />
        </label>
      </div>
    </div>
  );
}
