import { MAX_FAILS } from "../lib/game";

export default function Strikes({ fails }: { fails: number }) {
  return (
    <div
      className="strikes"
      role="img"
      aria-label={`${fails} essai${fails > 1 ? "s" : ""} raté${fails > 1 ? "s" : ""} sur ${MAX_FAILS}`}
    >
      <span className="strikes-label">Essais</span>
      {Array.from({ length: MAX_FAILS }, (_, i) => (
        <span key={i} className={`strike ${i < fails ? "on" : ""}`}>
          ✕
        </span>
      ))}
    </div>
  );
}
