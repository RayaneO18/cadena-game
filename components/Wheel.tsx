"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  index: number;
  value: number;
  disabled: boolean;
  onChange: (index: number, value: number) => void;
  onFocusWheel: (index: number) => void;
  onSubmit: () => void;
};

const wrap = (v: number) => (v + 10) % 10;
const DRAG_STEP = 28;

export default function Wheel({ index, value, disabled, onChange, onFocusWheel, onSubmit }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const current = useRef(value);
  const dragY = useRef<number | null>(null);
  const lastWheel = useRef(0);
  const [roll, setRoll] = useState({ dir: 0, key: 0 });

  current.current = value;

  const apply = (next: number, dir: 1 | -1) => {
    current.current = next;
    setRoll((r) => ({ dir, key: r.key + 1 }));
    onChange(index, next);
  };

  const step = (dir: 1 | -1) => {
    if (!disabled) apply(wrap(current.current + dir), dir);
  };

  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel.current < 90) return;
      lastWheel.current = now;
      stepRef.current(e.deltaY < 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === "ArrowUp") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onFocusWheel(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onFocusWheel(index + 1);
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      apply(Number(e.key), 1);
      onFocusWheel(index + 1);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      apply(0, -1);
      onFocusWheel(index - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      onSubmit();
    }
  };

  const label = `Chiffre ${index + 1}`;

  return (
    <div className="wheel">
      <button
        type="button"
        className="wheel-btn"
        aria-label={`${label}, augmenter`}
        disabled={disabled}
        tabIndex={-1}
        onClick={() => step(1)}
      >
        ▲
      </button>
      <div
        ref={box}
        className="wheel-window"
        data-wheel
        role="spinbutton"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={9}
        aria-valuenow={value}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (disabled) return;
          dragY.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (dragY.current === null) return;
          const dy = e.clientY - dragY.current;
          if (Math.abs(dy) >= DRAG_STEP) {
            step(dy < 0 ? 1 : -1);
            dragY.current = e.clientY;
          }
        }}
        onPointerUp={() => (dragY.current = null)}
        onPointerCancel={() => (dragY.current = null)}
      >
        <div key={roll.key} className={`wheel-strip ${roll.dir === 1 ? "inc" : roll.dir === -1 ? "dec" : ""}`}>
          <span>{wrap(value - 1)}</span>
          <span className="cur">{value}</span>
          <span>{wrap(value + 1)}</span>
        </div>
      </div>
      <button
        type="button"
        className="wheel-btn"
        aria-label={`${label}, diminuer`}
        disabled={disabled}
        tabIndex={-1}
        onClick={() => step(-1)}
      >
        ▼
      </button>
    </div>
  );
}
