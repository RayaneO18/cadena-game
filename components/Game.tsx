"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Padlock from "./Padlock";
import Clues from "./Clues";
import Strikes from "./Strikes";
import Stats, { EMPTY_STATS, type StatsData } from "./Stats";
import HelpModal from "./HelpModal";
import Confetti from "./Confetti";
import { LEVELS, MAX_FAILS, SIZES, buildClues, formatTime, nextSecret, type Clue } from "../lib/game";
import { load, save } from "../lib/storage";
import { vibrate } from "../lib/vibrate";

type Status = "playing" | "won" | "lost";
type Round = { n: number; secret: string; clues: Clue[] };

export default function Game() {
  const [size, setSize] = useState(4);
  const [round, setRound] = useState<Round | null>(null);
  const [digits, setDigits] = useState<number[]>([]);
  const [fails, setFails] = useState(0);
  const [status, setStatus] = useState<Status>("playing");
  const [elapsed, setElapsed] = useState(0);
  const [stats, setStats] = useState<StatsData>(EMPTY_STATS);
  const [help, setHelp] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [busy, setBusy] = useState(true);
  const startedAt = useRef(0);
  const booted = useRef(false);
  const closeHelp = useCallback(() => setHelp(false), []);

  const start = useCallback((n: number) => {
    setBusy(true);
    window.setTimeout(() => {
      const { secret, history } = nextSecret(n, load<string[]>(`history:${n}`, []));
      save(`history:${n}`, history);
      setRound({ n, secret, clues: buildClues(secret) });
      setDigits(Array<number>(n).fill(0));
      setFails(0);
      setStatus("playing");
      setElapsed(0);
      startedAt.current = Date.now();
      setBusy(false);
    }, 30);
  }, []);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    setStats({ ...EMPTY_STATS, ...load<Partial<StatsData>>("stats", {}) });
    const saved = load<number>("size", 4);
    const n = SIZES.includes(saved) ? saved : 4;
    setSize(n);
    start(n);
  }, [start]);

  useEffect(() => {
    if (status !== "playing" || busy || !round) return;
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt.current), 250);
    return () => window.clearInterval(id);
  }, [status, busy, round]);

  const changeLevel = (n: number) => {
    if (n === size || busy) return;
    setSize(n);
    save("size", n);
    start(n);
  };

  const changeDigit = (i: number, v: number) => {
    setDigits((d) => d.map((x, k) => (k === i ? v : x)));
  };

  const record = (won: boolean, time: number, n: number) => {
    setStats((s) => {
      const streak = won ? s.streak + 1 : 0;
      const best = { ...s.best };
      const key = String(n);
      if (won && (!best[key] || time < best[key])) best[key] = time;
      const next: StatsData = {
        played: s.played + 1,
        won: s.won + (won ? 1 : 0),
        streak,
        bestStreak: Math.max(s.bestStreak, streak),
        best,
      };
      save("stats", next);
      return next;
    });
  };

  const submit = () => {
    if (!round || busy || status !== "playing") return;
    const time = Date.now() - startedAt.current;

    if (digits.join("") === round.secret) {
      setElapsed(time);
      setStatus("won");
      record(true, time, round.n);
      return;
    }

    const count = fails + 1;
    setFails(count);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 520);
    vibrate([120, 60, 120]);

    if (count >= MAX_FAILS) {
      setElapsed(time);
      setStatus("lost");
      setDigits([...round.secret].map(Number));
      record(false, time, round.n);
    }
  };

  const left = MAX_FAILS - fails;
  const locked = busy || status !== "playing";

  return (
    <main className="app">
      <header className="top">
        <div>
          <h1>Cadenas</h1>
          <p className="level">
            Niveau : <strong>{LEVELS[size]}</strong>, {size} chiffres
          </p>
          <p className="rules">Tous les chiffres du code sont différents. Le 0 peut être en première position.</p>
        </div>
        <div className="tools">
          <span className="timer" role="timer" aria-label="Temps écoulé">
            {formatTime(elapsed)}
          </span>
          <button type="button" className="icon-btn" aria-label="Aide" onClick={() => setHelp(true)}>
            ?
          </button>
        </div>
      </header>

      <div className="levels" role="radiogroup" aria-label="Difficulté">
        {SIZES.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === size}
            className="level-btn"
            onClick={() => changeLevel(n)}
          >
            <span>{LEVELS[n]}</span>
            <small>{n} chiffres</small>
          </button>
        ))}
      </div>

      <div className={`layout ${busy ? "busy" : ""}`} aria-busy={busy}>
        <section className="left" aria-label="Cadenas">
          {round ? (
            <>
              <Padlock
                digits={digits}
                status={status}
                shaking={shaking}
                disabled={locked}
                onChange={changeDigit}
                onSubmit={submit}
              />
              <Strikes fails={fails} />
              <div className="message" role="status" aria-live="polite">
                {busy && <p>Préparation des indices…</p>}
                {!busy && status === "won" && (
                  <p className="win">Cadenas ouvert en {formatTime(elapsed)}. Bien joué !</p>
                )}
                {!busy && status === "lost" && (
                  <p className="lose">Cadenas bloqué. Le code était {[...round.secret].join(" ")}.</p>
                )}
                {!busy && status === "playing" && fails > 0 && (
                  <p className="warn">
                    Mauvais code. Il reste {left} essai{left > 1 ? "s" : ""}.
                  </p>
                )}
              </div>
              <div className="actions">
                <button type="button" className="btn" onClick={submit} disabled={locked}>
                  Déverrouiller
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => start(size)} disabled={busy}>
                  Réinitialiser
                </button>
              </div>
            </>
          ) : (
            <p className="message">Préparation du cadenas…</p>
          )}
        </section>

        <div className="right">
          {round && <Clues clues={round.clues} />}
        </div>
      </div>

      <Stats stats={stats} size={size} />
      {status === "won" && round && <Confetti key={round.secret} />}
      <HelpModal open={help} onClose={closeHelp} />
    </main>
  );
}
