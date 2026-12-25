"use client";
import { useId, useRef, useState } from "react";
import "./tag-input.css";

/** Type, press Enter, get a tag. Backspace on an empty field takes the last one back. */
export function TagInput({
  label,
  defaultTags = [],
  placeholder = "Add a tag",
  max = 12,
  onChange,
  className = "",
}: {
  label: string;
  defaultTags?: string[];
  placeholder?: string;
  max?: number;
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
  const remove = (tag: string) => {
    update(tags.filter((t) => t !== tag), `Removed ${tag}`);
    input.current?.focus();
  };
  return (
    <div className={`forme-tags ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="forme-tags-box" onClick={(e) => e.target === e.currentTarget && input.current?.focus()}>
        {tags.map((tag) => (
          <span key={tag} className="forme-tags-tag" data-repeat={tag.toLowerCase() === repeat || undefined} onAnimationEnd={() => setRepeat("")}>
            {tag}
            <button type="button" aria-label={`Remove ${tag}`} onClick={() => remove(tag)}>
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
            } else if (e.key === "Backspace" && !text && tags.length) remove(tags[tags.length - 1]);
          }}
        />
      </div>
      <span className="forme-tags-sr" role="status">
        {said}
      </span>
    </div>
  );
}
