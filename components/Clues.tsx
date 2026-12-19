import { describe, type Clue } from "../lib/game";

export default function Clues({ clues }: { clues: Clue[] }) {
  return (
    <section className="notebook" aria-labelledby="clues-title">
      <h2 id="clues-title">Les Indices</h2>
      <ul className="clue-list">
        {clues.map((c, i) => (
          <li key={c.code} className="clue" style={{ animationDelay: `${i * 70}ms` }}>
            <span className="clue-code" aria-label={`Code ${[...c.code].join(" ")}`}>
              {[...c.code].map((d, k) => (
                <b key={k} aria-hidden="true">
                  {d}
                </b>
              ))}
            </span>
            <span className="clue-pips" aria-hidden="true">
              {Array.from({ length: c.correct }, (_, k) => (
                <span key={`o${k}`} className="pip ok" />
              ))}
              {Array.from({ length: c.misplaced }, (_, k) => (
                <span key={`m${k}`} className="pip mis" />
              ))}
            </span>
            <span className="clue-text">
              {describe(c)}
              {c.correct + c.misplaced === 0 && " (aucun de ces chiffres)"}
            </span>
          </li>
        ))}
      </ul>
      <p className="legend">
        <span className="pip ok" aria-hidden="true" /> bien placé
        <span className="pip mis" aria-hidden="true" /> mal placé
      </p>
    </section>
  );
}
