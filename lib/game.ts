export type Feedback = { correct: number; misplaced: number };
export type Clue = Feedback & { code: string };

export const SIZES = [3, 4, 5, 6, 7];
export const LEVELS: Record<number, string> = { 3: "Facile", 4: "Moyen", 5: "Difficile", 6: "Expert", 7: "Maître" };
export const MAX_FAILS = 3;

const SAMPLES = 4;
const ATTEMPTS = 40;

const cache = new Map<number, string[]>();

export function allCodes(n: number): string[] {
  const hit = cache.get(n);
  if (hit) return hit;
  const out: string[] = [];
  const walk = (prefix: string, used: number) => {
    if (prefix.length === n) {
      out.push(prefix);
      return;
    }
    for (let d = 0; d < 10; d++) {
      if (!(used & (1 << d))) walk(prefix + d, used | (1 << d));
    }
  };
  walk("", 0);
  cache.set(n, out);
  return out;
}

export function feedback(secret: string, guess: string): Feedback {
  let correct = 0;
  let misplaced = 0;
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === secret[i]) correct++;
    else if (secret.includes(guess[i])) misplaced++;
  }
  return { correct, misplaced };
}

const rand = (max: number) => Math.floor(Math.random() * max);

export function nextSecret(n: number, played: string[]): { secret: string; history: string[] } {
  const pool = allCodes(n);
  let history = played.length >= pool.length ? [] : played;
  const used = new Set(history);
  let secret = "";
  for (let i = 0; i < 60 && !secret; i++) {
    const c = pool[rand(pool.length)];
    if (!used.has(c)) secret = c;
  }
  if (!secret) {
    const free = pool.filter((c) => !used.has(c));
    secret = free[rand(free.length)];
  }
  history = [...history, secret];
  return { secret, history };
}

const COUNTS: Record<number, [number, number]> = { 3: [4, 5], 4: [4, 5], 5: [4, 6], 6: [5, 6], 7: [5, 6] };

const same = (a: Feedback, b: Feedback) => a.correct === b.correct && a.misplaced === b.misplaced;
const narrow = (list: string[], code: string, fb: Feedback) => list.filter((c) => same(feedback(c, code), fb));
const calm = (fb: Feedback, n: number) =>
  fb.misplaced <= Math.max(2, Math.floor(n / 2)) && fb.correct + fb.misplaced <= Math.max(2, n - 2);
const overlaps = (code: string, prev: string[]) => prev.some((p) => [...code].some((d) => p.includes(d)));

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function opener(secret: string): Clue {
  const n = secret.length;
  const absent = [..."0123456789"].filter((d) => !secret.includes(d));

  if (absent.length >= n) {
    const code = shuffle(absent).slice(0, n).join("");
    return { code, correct: 0, misplaced: 0 };
  }

  const k = n - absent.length;
  for (let t = 0; t < 300; t++) {
    const keep = rand(n);
    const others = shuffle([...secret].map((d, i) => ({ d, i })).filter((x) => x.i !== keep)).slice(0, k - 1);
    const slots = shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => i !== keep));
    const out: string[] = Array(n).fill("");
    out[keep] = secret[keep];
    let ok = true;
    for (const o of others) {
      const at = slots.findIndex((p) => p !== o.i && out[p] === "");
      if (at < 0) {
        ok = false;
        break;
      }
      out[slots[at]] = o.d;
    }
    if (!ok) continue;
    const fill = shuffle(absent);
    for (let p = 0; p < n; p++) if (out[p] === "") out[p] = fill.pop() as string;
    const code = out.join("");
    const fb = feedback(secret, code);
    if (fb.correct === 1 && fb.misplaced === k - 1) return { code, ...fb };
  }
  let code = secret;
  while (code === secret) code = shuffle([..."0123456789"]).slice(0, n).join("");
  return { code, ...feedback(secret, code) };
}

function tryClues(secret: string, pool: string[], limit: number, strict: boolean): Clue[] | null {
  const n = secret.length;
  const first = opener(secret);
  const clues: Clue[] = [first];
  const seen = new Set<string>([first.code]);
  let remaining = narrow(pool, first.code, first);

  while (remaining.length > 1) {
    if (clues.length >= limit) return null;
    const prev = clues.slice(1).map((c) => c.code);
    const samples = remaining.length > 50000 ? 1 : SAMPLES;
    const cap = Math.floor(remaining.length * 0.85);
    let best: { clue: Clue; left: string[] } | null = null;
    let tested = 0;

    for (let t = 0; t < 80 && tested < samples; t++) {
      const code = pool[rand(pool.length)];
      if (code === secret || seen.has(code)) continue;
      const fb = feedback(secret, code);
      if (!calm(fb, n) || (prev.length > 0 && !overlaps(code, prev))) continue;
      tested++;
      const left = narrow(remaining, code, fb);
      if (left.length <= cap && (!best || left.length < best.left.length)) best = { clue: { code, ...fb }, left };
    }

    if (!best) {
      if (strict) return null;
      const others = remaining.filter((c) => c !== secret && !seen.has(c));
      const code = others[rand(others.length)];
      const fb = feedback(secret, code);
      best = { clue: { code, ...fb }, left: narrow(remaining, code, fb) };
    }

    seen.add(best.clue.code);
    clues.push(best.clue);
    remaining = best.left;
  }
  return clues;
}

function balanced(clues: Clue[], n: number): boolean {
  const [lo, hi] = COUNTS[n];
  return (
    clues.length >= lo &&
    clues.length <= hi &&
    clues.some((c) => c.correct > 0) &&
    clues.some((c) => c.misplaced > 0) &&
    clues.filter((c) => c.correct + c.misplaced === 0).length <= 2
  );
}

export function validateClues(secret: string, clues: Clue[]): boolean {
  const codes = clues.map((c) => c.code);
  if (new Set(codes).size !== codes.length) return false;
  if (codes.some((c) => c === secret || new Set(c).size !== c.length)) return false;
  if (clues.some((c) => !same(c, feedback(secret, c.code)))) return false;
  const sols = allCodes(secret.length).filter((c) => clues.every((k) => same(feedback(c, k.code), k)));
  return sols.length === 1 && sols[0] === secret;
}

export function buildClues(secret: string): Clue[] {
  const n = secret.length;
  const pool = allCodes(n);
  const hi = COUNTS[n][1];
  let fallback: Clue[] | null = null;

  for (let a = 0; a < ATTEMPTS; a++) {
    const clues = tryClues(secret, pool, hi, true);
    if (!clues || !validateClues(secret, clues)) continue;
    if (balanced(clues, n)) return clues;
    fallback ??= clues;
  }
  return fallback ?? (tryClues(secret, pool, Infinity, false) as Clue[]);
}

export function describe({ correct, misplaced }: Feedback): string {
  return `${correct} correct${correct > 1 ? "s" : ""}, ${misplaced} mal placé${misplaced > 1 ? "s" : ""}`;
}

export function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
