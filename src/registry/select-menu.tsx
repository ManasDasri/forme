"use client";
import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./select-menu.css";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  /** Neighbours with the same group sit under one heading. */
  group?: string;
  disabled?: boolean;
}
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const Face = ({ option }: { option: SelectOption }) => (
  <>
    {option.icon && <span className="forme-select-icon">{option.icon}</span>}
    <span className="forme-select-text">
      <span>{option.label}</span>
      {option.description && <small>{option.description}</small>}
    </span>
  </>
);

/** A select that opens with your current choice lying over the button, and lands the new one back on it. */
export function SelectMenu({
  label,
  options,
  placeholder = "Choose one",
  value,
  defaultValue = "",
  onChange,
  name,
  className = "",
}: {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const glide = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const typed = useRef({ text: "", at: 0 });
  const [own, setOwn] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const current = value ?? own;
  const chosen = options.findIndex((o) => o.value === current);
  const row = (i: number) => list.current!.querySelector<HTMLElement>(`[data-index="${i}"]`);
  const first = options.findIndex((o) => !o.disabled);

  const place = (fresh: boolean) => {
    const box = button.current!.getBoundingClientRect();
    const panel = pop.current!;
    const middle = box.top + box.height / 2;
    panel.style.width = `${box.width}px`;
    const height = panel.offsetHeight;
    const fit = (top: number) => Math.max(8, Math.min(top, innerHeight - height - 8));
    if (fresh) {
      const target = row(chosen < 0 ? first : chosen);
      const centre = target ? target.offsetTop + target.offsetHeight / 2 : 0;
      list.current!.scrollTop = centre - (middle - fit(middle - height / 2));
      offset.current = centre - list.current!.scrollTop;
    }
    panel.style.top = `${fit(middle - offset.current)}px`;
    panel.style.left = `${Math.max(8, Math.min(box.left, innerWidth - box.width - 8))}px`;
  };
  /** Runs from wherever the panel is right now, so opening and closing can interrupt each other. */
  const move = (to: Keyframe, fade: [number, number], from?: Keyframe) => {
    const panel = list.current!;
    const { clipPath, transform, opacity } = getComputedStyle(panel);
    panel.getAnimations().forEach((a) => a.cancel());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve(false);
    panel.animate({ opacity: [from ? 0 : Number(opacity), Number(to.opacity)] }, { duration: fade[1], delay: fade[0], fill: "both" });
    const travel = panel.animate([from ?? { clipPath, transform }, { clipPath: to.clipPath, transform: to.transform }], { duration: 280, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)", fill: "both" });
    return travel.finished.then(() => false, () => true);
  };
  const show = (at = chosen < 0 ? first : chosen) => {
    button.current?.focus();
    setActive(at);
    setOpen(true);
  };
  const close = (landing = chosen) => {
    if (!open) return;
    setOpen(false);
    const box = button.current!.getBoundingClientRect();
    const frame = pop.current!.getBoundingClientRect();
    const target = (row(landing < 0 ? first : landing) ?? list.current!).getBoundingClientRect();
    const shift = list.current!.getBoundingClientRect().top - frame.top;
    const top = target.top - shift + (target.height - box.height) / 2;
    // The chosen row travels to the button while the rest folds away behind it, then hands over.
    move(
      { opacity: 0, transform: `translateY(${box.top - top}px)`, clipPath: `inset(${top - frame.top}px 0px ${frame.bottom - top - box.height}px round 17px)` },
      [200, 80],
    ).then((interrupted) => {
      if (interrupted) return;
      pop.current?.hidePopover();
      list.current?.getAnimations().forEach((a) => a.cancel());
    });
  };
  const choose = (i: number) => {
    const option = options[i];
    if (!option || option.disabled) return;
    if (option.value !== current) {
      setOwn(option.value);
      onChange?.(option.value);
    }
    close(i);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const fresh = !pop.current!.matches(":popover-open");
    if (fresh) pop.current!.showPopover();
    place(true);
    const box = button.current!.getBoundingClientRect();
    const frame = pop.current!.getBoundingClientRect();
    move(
      { opacity: 1, transform: "translateY(0px)", clipPath: "inset(0px round 20px)" },
      [0, 40],
      fresh ? { transform: "translateY(0px)", clipPath: `inset(${box.top - frame.top}px 0px ${frame.bottom - box.bottom}px round 17px)` } : undefined,
    ).then((interrupted) => interrupted || list.current?.getAnimations().forEach((a) => a.cancel()));
    const follow = (e: Event) => e.target !== list.current && place(false);
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close();
    addEventListener("scroll", follow, true);
    addEventListener("resize", follow);
    document.addEventListener("pointerdown", outside);
    return () => {
      removeEventListener("scroll", follow, true);
      removeEventListener("resize", follow);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open) delete glide.current!.dataset.on;
    const target = open && row(active);
    if (!target) return;
    const fresh = glide.current!.dataset.on === undefined;
    glide.current!.style.transition = fresh ? "none" : "";
    glide.current!.style.transform = `translateY(${target.offsetTop}px)`;
    glide.current!.style.height = `${target.offsetHeight}px`;
    glide.current!.dataset.on = "";
    if (!fresh) target.scrollIntoView({ block: "nearest" });
  }, [open, active]);
  useEffect(() => {
    const form = button.current?.form;
    const reset = () => setOwn(defaultValue);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  const step = (from: number, by: number) => {
    let to = from;
    for (let i = from + Math.sign(by), left = Math.abs(by); options[i] && left > 0; i += Math.sign(by)) {
      if (options[i].disabled) continue;
      to = i;
      left--;
    }
    return to;
  };
  const search = (key: string, now: number) => {
    const memo = typed.current;
    memo.text = now - memo.at > 700 ? key : memo.text + key;
    memo.at = now;
    const text = plain(memo.text);
    // The same letter again walks through everything that starts with it.
    const same = [...text].every((c) => c === text[0]);
    const word = same ? text[0] : text;
    const from = Math.max(open ? active : chosen, 0) + (same ? 1 : 0);
    for (let i = 0; i < options.length; i++) {
      const at = (from + i) % options.length;
      if (!options[at].disabled && plain(options[at].label).startsWith(word)) return at;
    }
    return -1;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    const last = step(options.length, -1);
    const searching = e.timeStamp - typed.current.at < 700 && typed.current.text;
    if (e.key.length === 1 && !e.altKey && (e.key !== " " || searching)) {
      e.preventDefault();
      const at = search(e.key, e.timeStamp);
      if (!open) show(at < 0 ? undefined : at);
      else if (at >= 0) setActive(at);
      return;
    }
    if (!open) {
      if (!["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      return show(e.key === "Home" ? first : e.key === "End" ? last : undefined);
    }
    if (e.key === "Tab") {
      choose(active);
      return;
    }
    const to = { ArrowDown: step(active, 1), ArrowUp: step(active, -1), PageDown: step(active, 8), PageUp: step(active, -8), Home: first, End: last }[e.key];
    if (e.key === "Escape") close();
    else if (e.key === "Enter" || e.key === " " || (e.key === "ArrowUp" && e.altKey)) choose(active);
    else if (to !== undefined) setActive(to);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const groups: { name?: string; items: number[] }[] = [];
  options.forEach((o, i) => {
    if (!i || o.group !== options[i - 1].group) groups.push({ name: o.group, items: [] });
    groups[groups.length - 1].items.push(i);
  });
  return (
    <div ref={root} className={`forme-select ${className}`}>
      <span id={`${id}-label`} className="forme-select-label" onClick={() => button.current?.focus()}>
        {label}
      </span>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label`}
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
        onBlur={() => close()}
      >
        {chosen < 0 ? <span className="forme-select-text forme-select-empty">{placeholder}</span> : <Face option={options[chosen]} />}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m8 9.5 4-4 4 4m-8 5 4 4 4-4" />
        </svg>
      </button>
      {/* Pressing inside keeps the focus on the button. */}
      <div ref={pop} className="forme-select-pop" popover="manual" data-closing={!open || undefined} onMouseDown={(e) => e.preventDefault()}>
        <div ref={list} id={`${id}-list`} className="forme-select-list" role="listbox" tabIndex={-1} aria-labelledby={`${id}-label`}>
          <div ref={glide} className="forme-select-glide" aria-hidden="true" />
          {groups.map((group, g) => (
            <div key={g} role={group.name ? "group" : "presentation"} aria-labelledby={group.name ? `${id}-g${g}` : undefined}>
              {group.name && (
                <div id={`${id}-g${g}`} className="forme-select-group">
                  {group.name}
                </div>
              )}
              {group.items.map((i) => (
                <div
                  key={options[i].value}
                  id={`${id}-${i}`}
                  data-index={i}
                  className="forme-select-row"
                  role="option"
                  aria-selected={i === chosen}
                  aria-disabled={options[i].disabled || undefined}
                  onPointerMove={(e) => e.pointerType === "mouse" && !options[i].disabled && setActive(i)}
                  onClick={() => choose(i)}
                >
                  <Face option={options[i]} />
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m5.5 12.5 4.3 4.3 8.7-9.3" />
                  </svg>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
