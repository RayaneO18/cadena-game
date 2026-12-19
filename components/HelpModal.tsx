"use client";

import { useEffect, useRef } from "react";

export default function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="help-title">Comment jouer</h2>
        <p>
          Le cadenas cache un code dont tous les chiffres sont différents : aucun doublon. Le 0 peut être en première
          position. Vous avez 3 essais pour le trouver.
        </p>
        <p>
          Chaque indice est un code d'essai accompagné de deux informations :
        </p>
        <ul>
          <li>
            <span className="pip ok" aria-hidden="true" /> <strong>correct</strong> : le chiffre est dans le code, à
            la bonne place.
          </li>
          <li>
            <span className="pip mis" aria-hidden="true" /> <strong>mal placé</strong> : le chiffre est dans le code,
            mais à une autre place.
          </li>
        </ul>
        <p>
          <strong>Exemple.</strong> Le code caché est 1 6 4. L'indice 1 4 8 donne « 1 correct, 1 mal placé » : le 1 est
          bien placé, le 4 est dans le code mais pas en 2e position, le 8 n'y est pas.
        </p>
        <p>
          Croisez les indices jusqu'à ne garder qu'un seul code possible, réglez les roues, puis appuyez sur
          Déverrouiller.
        </p>
        <p>
          <strong>Commandes.</strong> Flèches ▲ ▼, molette, glisser du doigt, ou clavier : flèches haut et bas, chiffres
          0 à 9, flèches gauche et droite pour changer de roue, Entrée pour déverrouiller.
        </p>
        <button ref={closeBtn} type="button" className="btn" onClick={onClose}>
          Compris
        </button>
      </div>
    </div>
  );
}
