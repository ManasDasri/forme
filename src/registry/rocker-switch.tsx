"use client";
import { useState } from "react";
import "./rocker-switch.css";

/** A wall switch that rocks between on and off, with a pilot light. */
export function RockerSwitch({
  checked,
  defaultChecked = false,
  onChange,
  label,
  className = "",
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultChecked);
  const on = checked ?? own;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`forme-rocker ${className}`}
      onClick={() => {
        setOwn(!on);
        onChange?.(!on);
      }}
    >
      <span className="forme-rocker-paddle" aria-hidden="true">
        <i />
      </span>
    </button>
  );
}
