"use client";

import { useMemo, type CSSProperties } from "react";

const COLORS = ["#f4c542", "#ff6b6b", "#4dd0e1", "#ffffff", "#9be564", "#ff9ff3"];

export default function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 52 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.7,
        dur: 2.4 + Math.random() * 1.6,
        rot: Math.random() * 360,
        w: 6 + Math.random() * 7,
        color: COLORS[i % COLORS.length],
      })),
    [],
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.w * 1.6,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
              "--r": `${p.rot}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
