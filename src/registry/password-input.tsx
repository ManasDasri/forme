"use client";
import type { InputHTMLAttributes } from "react";
import { useId, useState } from "react";
import "./password-input.css";

const words = ["Too short", "Weak", "Fair", "Good", "Strong"];
const kinds = (value: string) => [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]|_/].filter((r) => r.test(value)).length;
/** A rough guide only: length first, then variety. Check real strength on your server. */
export function passwordScore(value: string) {
  if (value.length < 8) return 0;
  const varied = new Set(value).size;
  if (varied < 5) return 1;
  return Math.min(4, 1 + (value.length >= 12 ? 1 : 0) + (value.length >= 16 ? 1 : 0) + (kinds(value) >= 3 ? 1 : 0));
}
/** What would help most right now, in plain words. */
function advice(value: string) {
  if (value.length < 8) return `${8 - value.length} more ${value.length === 7 ? "character" : "characters"} to go`;
  if (new Set(value).size < 5) return "Use more different characters";
  if (kinds(value) < 3) return "Mix in capitals, numbers or symbols";
  if (value.length < 12) return "Another word would help";
  return value.length < 16 ? `${16 - value.length} more and it is strong` : "";
}
/** A password field that says what would make it stronger, warns about Caps Lock, and has an eye that opens to peek. */
export function PasswordInput({
  label = "Password",
  className = "",
  onChange,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue"> & { label?: string }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const score = passwordScore(value);
  return (
    <div className={`forme-password ${className}`} data-score={value ? score : undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="forme-password-field">
        <input
          autoComplete="new-password"
          {...props}
          id={id}
          type={shown ? "text" : "password"}
          value={value}
          aria-describedby={`${id}-hint`}
          spellCheck={false}
          onKeyDown={(e) => {
            setCaps(e.getModifierState("CapsLock"));
            props.onKeyDown?.(e);
          }}
          onKeyUp={(e) => {
            setCaps(e.getModifierState("CapsLock"));
            props.onKeyUp?.(e);
          }}
          onBlur={(e) => {
            setCaps(false);
            props.onBlur?.(e);
          }}
          onChange={(e) => {
            setValue(e.target.value);
            onChange?.(e);
          }}
        />
        <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path className="is-open" d="M3 16c3.4-5.6 7.8-8.4 13-8.4S25.6 10.4 29 16c-3.4 5.6-7.8 8.4-13 8.4S6.4 21.6 3 16Z" />
            <circle className="is-open is-pupil" cx="16" cy="16" r="4.6" />
            <path className="is-shut" d="M3 14c3.4 4.6 7.8 6.9 13 6.9S25.6 18.6 29 14M7.5 18.6 5 22m11-1.1V25m8.5-6.4L27 22" />
          </svg>
        </button>
      </div>
      <div className="forme-password-bars" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <i key={n} data-on={(value && n <= Math.max(1, score)) || undefined} />
        ))}
      </div>
      <p id={`${id}-hint`} role="status">
        {value && score > 0 && <b>{words[score]}</b>}
        <span>{caps ? "Caps Lock is on" : value ? advice(value) : "Use 8 characters or more"}</span>
      </p>
    </div>
  );
}
