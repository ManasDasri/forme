"use client";
import { useId, useRef, useState } from "react";
import "./otp-input.css";

/** One real input drawn as separate cells, so paste, SMS autofill, and screen readers just work. A wrong code can be refused. */
export function OtpInput({
  length = 6,
  label = "Verification code",
  onComplete,
  numeric = true,
  errorText = "That code did not match. Try again",
  name,
  className = "",
}: {
  length?: number;
  label?: string;
  /** Return false, or a promise of false, to refuse the code. The next digit typed starts again. */
  onComplete?: (code: string) => unknown;
  /** Shown under a refused code. */
  errorText?: string;
  name?: string;
  numeric?: boolean;
  className?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [caret, setCaret] = useState(0);
  const [wrong, setWrong] = useState(false);
  const latest = useRef("");
  const sync = () => setCaret(Math.min(input.current?.selectionStart ?? value.length, length - 1));
  return (
    <div className={`forme-otp ${className}`} data-wrong={wrong || undefined} style={{ ["--forme-otp-length" as string]: length }}>
      <label htmlFor={id} className="forme-otp-label">
        {label}
      </label>
      <div className="forme-otp-cells">
        <input
          ref={input}
          id={id}
          name={name}
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? `${id}-error` : undefined}
          value={value}
          inputMode={numeric ? "numeric" : "text"}
          autoComplete="one-time-code"
          pattern={numeric ? `\\d{${length}}` : undefined}
          spellCheck={false}
          onFocus={() => (setFocused(true), sync())}
          onBlur={() => setFocused(false)}
          onSelect={sync}
          onChange={(e) => {
            const typed = numeric ? e.target.value.replace(/\D/g, "") : e.target.value.replace(/\s/g, "");
            // After a refusal, one more digit begins a new code instead of being ignored.
            const next = (wrong && typed.length === length + 1 ? typed.slice(-1) : typed).slice(0, length);
            setWrong(false);
            latest.current = next;
            setValue(next);
            setCaret(Math.min(next.length, length - 1));
            if (next.length === length && next !== value)
              Promise.resolve(onComplete?.(next)).then(
                (answer) => answer === false && latest.current === next && setWrong(true),
                () => latest.current === next && setWrong(true),
              );
          }}
        />
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="forme-otp-cell"
            data-filled={i < value.length || undefined}
            data-active={(focused && i === Math.min(caret, value.length)) || undefined}
          >
            {value[i] ?? ""}
          </span>
        ))}
      </div>
      {wrong && (
        <p id={`${id}-error`} role="alert">
          {errorText}
        </p>
      )}
    </div>
  );
}
