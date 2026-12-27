"use client";
import type { FormEvent, MouseEvent, ReactElement, ReactNode } from "react";
import { cloneElement, useEffect, useId, useRef, useState } from "react";
import "./modal-dialog.css";

/** Animate from wherever the node is now, so a change of mind never jumps. */
const glide = (node: HTMLElement, to: Record<string, string>, duration: number, delay = 0) => {
  const now = getComputedStyle(node) as unknown as Record<string, string>;
  const from = Object.fromEntries(Object.keys(to).map((key) => [key, now[key]]));
  node.getAnimations().forEach((a) => a.cancel());
  return node.animate([from, to], { duration, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
};

/** A question that grows out of the button that asked it, and goes back there when it is answered. */
export function ModalDialog({
  trigger,
  title,
  children,
  confirm = "Confirm",
  cancel = "Cancel",
  onConfirm,
  destructive = false,
  typeToConfirm,
  size = "medium",
  open,
  onOpenChange,
  className = "",
}: {
  /** Your own button. Leave it out and control `open` when something else asks, such as a menu item. */
  trigger?: ReactElement<{ onClick?: (e: MouseEvent<HTMLElement>) => void; "aria-haspopup"?: "dialog" }>;
  title: string;
  children?: ReactNode;
  confirm?: string;
  cancel?: string;
  /** Return a promise to hold the dialog open while it runs. If it throws, the error's message is shown. */
  onConfirm?: () => unknown;
  destructive?: boolean;
  /** A word to type before the confirm button works. Capitals don't matter. */
  typeToConfirm?: string;
  size?: "small" | "medium" | "large";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const id = useId();
  const [own, setOwn] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const shown = open ?? own;
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const pressed = useRef<EventTarget | null>(null);
  const ready = !typeToConfirm || word.trim().toLowerCase() === typeToConfirm.trim().toLowerCase();

  const change = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  const dismiss = () => {
    if (!busy) return change(false);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dialog.current!.animate({ translate: ["0", "-7px", "5px", "-2px", "0"] }, { duration: 300, easing: "ease-out" });
  };

  const release = () => {
    origin.current?.style.removeProperty("opacity");
    document.documentElement.style.removeProperty("scrollbar-gutter");
  };
  useEffect(() => {
    const node = dialog.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = [node, sheet.current!, ghost.current!, form.current!];
    /** Where the button is now, as a pose the dialog can take. */
    const button = () => {
      const from = origin.current;
      const b = from?.getBoundingClientRect();
      if (!from?.isConnected || !b?.width || still) return null;
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      return {
        translate: `${b.left + b.width / 2 - node.offsetLeft - w / 2}px ${b.top + b.height / 2 - node.offsetTop - h / 2}px`,
        clipPath: `inset(${(h - b.height) / 2}px ${(w - b.width) / 2}px round ${parseFloat(getComputedStyle(from).borderRadius) || 0}px)`,
      };
    };
    if (shown) {
      if (!node.open) {
        setWord("");
        setFailure("");
        const active = document.activeElement as HTMLElement | null;
        if (!origin.current?.isConnected) origin.current = active === document.body ? null : active;
        const page = document.documentElement;
        if (innerWidth > page.clientWidth) page.style.scrollbarGutter = "stable"; // Keeps the page still when its scrollbar goes.
        node.showModal();
        form.current!.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true });
        form.current!.scrollTop = 0;
        const pose = button();
        if (pose) {
          const copy = origin.current!.cloneNode(true) as HTMLElement;
          copy.removeAttribute("id");
          copy.style.cssText += `;width:${origin.current!.offsetWidth}px;margin:0;position:static;flex:none;background:none;border-color:transparent;box-shadow:none`;
          ghost.current!.replaceChildren(copy);
          ghost.current!.style.background = getComputedStyle(origin.current!).backgroundColor;
          origin.current!.style.opacity = "0";
          glide(node, { translate: pose.translate }, 0);
          glide(sheet.current!, { clipPath: pose.clipPath }, 0);
          glide(ghost.current!, { opacity: "1" }, 0);
          glide(form.current!, { opacity: "0" }, 0);
        } else if (!still) glide(node, { opacity: "0", scale: "0.96" }, 0);
      }
      node.dataset.shown = "";
      if (still) return;
      glide(node, { translate: "0px", opacity: "1", scale: "1" }, 460).onfinish = () => layers.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
      glide(sheet.current!, { clipPath: "inset(0px round 26px)" }, 460);
      glide(ghost.current!, { opacity: "0" }, 220);
      glide(form.current!, { opacity: "1" }, 300, 90);
    } else if (node.open) {
      delete node.dataset.shown;
      const pose = button();
      const end = () => {
        release();
        node.close();
        ghost.current!.replaceChildren();
        layers.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
        origin.current = null;
      };
      if (still) return end();
      if (!pose) {
        glide(node, { opacity: "0", scale: "0.96" }, 200).onfinish = end;
        return;
      }
      glide(form.current!, { opacity: "0" }, 140);
      glide(ghost.current!, { opacity: "1" }, 240, 60);
      glide(sheet.current!, { clipPath: pose.clipPath }, 380);
      glide(node, { translate: pose.translate }, 380).onfinish = end;
    }
  }, [shown]);
  useEffect(() => release, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!ready) return form.current!.querySelector("input")?.focus();
    setFailure("");
    setBusy(true);
    try {
      await onConfirm?.();
      change(false);
    } catch (error) {
      setFailure((error instanceof Error && error.message) || "That didn't work. Nothing has changed.");
    }
    setBusy(false);
  };

  return (
    <>
      {trigger &&
        cloneElement(trigger, {
          "aria-haspopup": "dialog",
          onClick: (e) => {
            trigger.props.onClick?.(e);
            if (e.defaultPrevented) return;
            origin.current = e.currentTarget;
            change(true);
          },
        })}
      <dialog
        ref={dialog}
        role={destructive ? "alertdialog" : undefined}
        aria-labelledby={`${id}title`}
        aria-describedby={children ? `${id}body` : undefined}
        className={`forme-dialog ${className}`}
        data-size={size}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          dismiss();
        }}
        onCancel={(e) => {
          e.preventDefault();
          dismiss();
        }}
        onPointerDown={(e) => (pressed.current = e.target)}
        onClick={(e) => e.target === e.currentTarget && pressed.current === e.currentTarget && dismiss()}
      >
        <div ref={sheet} className="forme-dialog-sheet">
          <div ref={ghost} className="forme-dialog-ghost" aria-hidden="true" inert />
          <form ref={form} onSubmit={submit} aria-busy={busy}>
            <h2 id={`${id}title`}>{title}</h2>
            {children && (
              <div id={`${id}body`} className="forme-dialog-body">
                {children}
              </div>
            )}
            {typeToConfirm && (
              <label>
                <span>
                  Type <b>{typeToConfirm}</b> to confirm
                </span>
                <input
                  data-first=""
                  value={word}
                  readOnly={busy}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(e) => setWord(e.target.value)}
                />
              </label>
            )}
            <p role="alert" className="forme-dialog-failure">
              {failure}
            </p>
            <div className="forme-dialog-actions">
              <button type="button" data-first={destructive ? "" : undefined} aria-disabled={busy} onClick={dismiss}>
                {cancel}
              </button>
              <button type="submit" data-first="" data-tone={destructive ? "danger" : "plain"} data-busy={busy || undefined} aria-disabled={busy || !ready}>
                <span>{confirm}</span>
                <i aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
