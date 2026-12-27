"use client";
import { useId, useRef, useState } from "react";
import "./tag-input.css";

/** Type, press Enter, get a tag. Backspace on an empty field hands the last one back to you, ready to correct. */
export function TagInput({
  label,
  defaultTags = [],
  placeholder = "Add a tag",
  max = 12,
  name,
  onChange,
  className = "",
}: {
  label: string;
  defaultTags?: string[];
  placeholder?: string;
  max?: number;
  /** Submits one value for each tag. */
  name?: string;
  onChange?: (tags: string[]) => void;
  className?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useState(defaultTags);
  const [text, setText] = useState("");
  const [repeat, setRepeat] = useState("");
  const [said, setSaid] = useState("");
  const update = (next: string[], message: string) => {
    setTags(next);
    setSaid(message);
    onChange?.(next);
  };
  const add = (raw: string) => {
    const parts = raw.split(",").map((t) => t.trim()).filter(Boolean);
    const fresh = [...new Set(parts)].filter((t) => !tags.some((x) => x.toLowerCase() === t.toLowerCase())).slice(0, max - tags.length);
    if (parts.length && !fresh.length) {
      setRepeat(parts[0].toLowerCase());
      setSaid(tags.length >= max ? `Limit of ${max} reached` : `${parts[0]} is already added`);
    }
    if (fresh.length) update([...tags, ...fresh], `Added ${fresh.join(", ")}`);
    setText("");
  };
  const live = useRef(tags);
  live.current = tags;
  const remove = async (tag: string, node: HTMLElement) => {
    input.current?.focus();
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
      const width = `${node.offsetWidth}px`;
      // It closes up to nothing, gap included, so the tags after it slide along.
      await node
        .animate([{ width, minWidth: 0 }, { width: 0, minWidth: 0, paddingInline: 0, marginRight: "-6px", opacity: 0 }], { duration: 170, easing: "ease-out", fill: "forwards" })
        .finished.catch(() => {});
    }
    update(live.current.filter((t) => t !== tag), `Removed ${tag}`);
  };
  return (
    <div className={`forme-tags ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="forme-tags-box" onClick={(e) => e.target === e.currentTarget && input.current?.focus()}>
        {tags.map((tag) => (
          <span key={tag} className="forme-tags-tag" data-repeat={tag.toLowerCase() === repeat || undefined} onAnimationEnd={() => setRepeat("")}>
            <span>{tag}</span>
            {name && <input type="hidden" name={name} value={tag} />}
            <button type="button" aria-label={`Remove ${tag}`} onMouseDown={(e) => e.preventDefault()} onClick={(e) => remove(tag, e.currentTarget.parentElement!)}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="m3 3 6 6m0-6L3 9" />
              </svg>
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={id}
          value={text}
          placeholder={tags.length ? "" : placeholder}
          onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter" && text.trim()) {
              e.preventDefault();
              add(text);
            } else if (e.key === "Backspace" && !text && tags.length && !e.repeat) {
              e.preventDefault();
              const tag = tags[tags.length - 1];
              update(tags.slice(0, -1), `${tag} is back in the field to edit`);
              setText(tag);
            }
          }}
          onBlur={() => text.trim() && add(text)}
        />
      </div>
      <span className="forme-tags-sr" role="status">
        {said}
      </span>
    </div>
  );
}
