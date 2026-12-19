"use client";

import { useRef, type CSSProperties } from "react";
import Wheel from "./Wheel";

type Props = {
  digits: number[];
  status: "playing" | "won" | "lost";
  shaking: boolean;
  disabled: boolean;
  onChange: (index: number, value: number) => void;
  onSubmit: () => void;
};

export default function Padlock({ digits, status, shaking, disabled, onChange, onSubmit }: Props) {
  const plate = useRef<HTMLDivElement>(null);

  const focusWheel = (i: number) => {
    const wheels = plate.current?.querySelectorAll<HTMLElement>("[data-wheel]");
    wheels?.[Math.max(0, Math.min(digits.length - 1, i))]?.focus();
  };

  return (
    <div
      className={`padlock ${status} ${shaking ? "shake" : ""}`}
      style={{ "--n": digits.length } as CSSProperties}
    >
      <div className="shackle" aria-hidden="true" />
      <div className="lock-body">
        <div ref={plate} className="plate" role="group" aria-label="Roues du cadenas">
          {digits.map((d, i) => (
            <Wheel
              key={i}
              index={i}
              value={d}
              disabled={disabled}
              onChange={onChange}
              onFocusWheel={focusWheel}
              onSubmit={onSubmit}
            />
          ))}
        </div>
        <span className="keyhole" aria-hidden="true" />
      </div>
      {status === "lost" && (
        <div className="chains" aria-hidden="true">
          <i />
          <i />
        </div>
      )}
    </div>
  );
}
