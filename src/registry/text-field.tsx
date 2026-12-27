"use client";
import type { FocusEvent, FormEvent, InputHTMLAttributes, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./text-field.css";

type Field = HTMLInputElement | HTMLTextAreaElement;
type Native = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "value" | "defaultValue" | "onChange" | "maxLength" | "children">;

/** A text field with kind timing: it never scolds while you type, checks when you leave, and forgives the moment you fix it. */
export function TextField({
  label,
  hint,
  error,
  prefix,
  suffix,
  limit,
  multiline = false,
  validate,
  value,
  defaultValue = "",
  onChange,
  className = "",
  ...native
}: Native & {
  label: string;
  hint?: string;
  /** For what only your server knows, such as a name already taken. You set it and you clear it. */
  error?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Counts down as you type. Typing past it is allowed, so a long paste is never cut, but the field will not pass. */
  limit?: number;
  /** A text area that grows with its text. */
  multiline?: boolean;
  /** Return what is wrong, in words, or nothing. Runs with the native checks (required, type, pattern) and blocks the form. */
  validate?: (value: string) => string | undefined | null | false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}) {
  const id = useId();
  const field = useRef<Field>(null);
  const [own, setOwn] = useState(defaultValue);
  const [found, setFound] = useState("");
  const [leaving, setLeaving] = useState("");
  const [fixed, setFixed] = useState(false);
  const erred = useRef(false);
  const typed = useRef(false);
  const text = value ?? own;
  const left = limit === undefined ? 0 : limit - text.length;
  const shown = error || found;
  // The words stay on the slip while it slides away.
  if (shown && shown !== leaving) setLeaving(shown);

  const check = (el: Field, next: string) => {
    const over = limit === undefined ? 0 : next.length - limit;
    el.setCustomValidity(validate?.(next) || (over > 0 ? `Too long by ${over} ${over === 1 ? "character" : "characters"}.` : ""));
    return el.validationMessage;
  };
  const say = (message: string) => {
    if (message) erred.current = true;
    setFound(message);
  };
  // Keeps the browser's own form checks in step, so a form cannot be sent with a bad value.
  useEffect(() => {
    if (field.current) check(field.current, text);
  });
  useEffect(() => {
    const form = field.current?.form;
    const reset = () => {
      setOwn(defaultValue);
      setFound("");
      setFixed(false);
      erred.current = typed.current = false;
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  const shared = {
    ...native,
    id: native.id ?? id,
    ref: field as never,
    value: text,
    placeholder: native.placeholder ?? " ",
    "aria-invalid": !!shown || undefined,
    "aria-describedby": [hint && `${id}-hint`, shown && `${id}-error`, limit !== undefined && `${id}-count`].filter(Boolean).join(" ") || undefined,
    onChange: (e: { target: Field }) => {
      const next = e.target.value;
      const wrong = check(e.target, next);
      typed.current = true;
      // A different complaint means this one was dealt with. The new one waits until they leave.
      if (found && wrong !== found) say("");
      setFixed(erred.current && !wrong);
      setOwn(next);
      onChange?.(next);
    },
    onBlur: (e: FocusEvent<HTMLInputElement>) => {
      native.onBlur?.(e);
      if (!typed.current) return;
      const wrong = check(e.target, e.target.value);
      say(wrong);
      setFixed(erred.current && !wrong);
    },
    onInvalid: (e: FormEvent<HTMLInputElement>) => {
      native.onInvalid?.(e);
      const el = e.currentTarget;
      e.preventDefault();
      typed.current = true;
      say(el.validationMessage);
      setFixed(false);
      if (el.form?.querySelector("input:invalid, textarea:invalid, select:invalid") === el) el.focus();
    },
  };
  return (
    <div className={`forme-field ${className}`} data-error={!!shown || undefined}>
      <div
        className="forme-field-box"
        onPointerDown={(e) => {
          if (e.target === field.current) return;
          e.preventDefault();
          field.current?.focus();
        }}
      >
        <label htmlFor={shared.id}>{label}</label>
        {prefix !== undefined && <span className="forme-field-affix">{prefix}</span>}
        {multiline ? (
          <span className="forme-field-grow" data-text={text}>
            <textarea rows={1} {...(shared as object)} />
          </span>
        ) : (
          <input type="text" {...shared} />
        )}
        {suffix !== undefined && <span className="forme-field-affix">{suffix}</span>}
        <svg className="forme-field-tick" viewBox="0 0 24 24" aria-hidden="true" data-on={(fixed && !shown) || undefined}>
          <path d="m5.5 12.5 4.3 4.3 8.7-9.3" pathLength="1" />
        </svg>
      </div>
      <div className="forme-field-under">
        <p className="forme-field-note">
          <span id={`${id}-hint`}>{hint}</span>
          {limit !== undefined && (
            <span id={`${id}-count`} className="forme-field-count" data-over={left < 0 || undefined}>
              {left < 0 ? `${-left} over` : `${left} left`}
            </span>
          )}
        </p>
        <p id={`${id}-error`} className="forme-field-error" aria-live="polite" onTransitionEnd={() => !shown && setLeaving("")}>
          {leaving}
        </p>
      </div>
    </div>
  );
}
