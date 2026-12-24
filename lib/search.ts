import type { Company } from "./types.ts";

export const MAX_QUERY = 100;

const SUFFIXES = new Set(["private", "pvt", "limited", "ltd", "llp", "opc"]);
export function words(text: string): string[] {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’.]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const core = (list: string[]) => {
  const kept = list.filter((w) => !SUFFIXES.has(w));
  return kept.length ? kept : list;
};

const compact = (text: string) => words(text).join("");

export function distance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d = Array.from({ length: rows }, (_, i) => {
    const row = new Array<number>(cols).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j < cols; j++) d[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}
const allowedTypos = (length: number) => (length < 4 ? 0 : length < 8 ? 1 : 2);

function wordScore(q: string, w: string): number {
  if (q === w) return 1;
  if (w.startsWith(q)) return 0.9;
  if (q.length >= 3 && w.includes(q)) return 0.7;

  const limit = allowedTypos(q.length);
  if (limit === 0) return 0;

  const whole = distance(q, w);
  if (whole <= limit) return 0.8 - 0.1 * whole;

  // A misspelt, half-typed word: "infrat" for "infratech".
  if (w.length > q.length && distance(q, w.slice(0, q.length)) <= 1)
    return 0.55;

  return 0;
}

function nameScore(query: string[], name: string): number {
  if (!name) return 0;

  const q = core(query);
  const all = words(name);
  const n = core(all);
  const qJoined = q.join("");
  const nJoined = n.join("");

  if (qJoined === nJoined) return 100;
  if (nJoined.startsWith(qJoined)) return 90;

  // Spaces added or missed: "blue star" and "bluestar".
  if (qJoined.length >= 5 && nJoined.includes(qJoined)) return 80;

  const scores = q.map((word) =>
    Math.max(0, ...all.map((w) => wordScore(word, w))),
  );
  const matched = scores.filter((s) => s > 0).length;
  const average = scores.reduce((a, b) => a + b, 0) / q.length;

  if (matched === q.length) {
    // Prefer names with fewer extra words.
    return average * 75 - Math.max(0, n.length - q.length);
  }

  // With three or more words, forgive one that matches nothing.
  if (q.length >= 3 && matched === q.length - 1) return average * 45;

  if (
    qJoined.length >= 6 &&
    distance(qJoined, nJoined) <= allowedTypos(qJoined.length)
  )
    return 60;

  return 0;
}

function numberScore(query: string, number: string): number {
  const q = compact(query);
  const n = compact(number);

  if (!q || !/\d/.test(q)) return 0;
  if (q === n) return 120;
  if (q.length >= 4 && n.startsWith(q)) return 95;
  if (q.length >= 5 && n.includes(q)) return 85;
  if (q.length >= 8 && distance(q, n) <= 2) return 65;

  return 0;
}
export type Hit = {
  company: Company;
  score: number;
  via: "name" | "old name" | "number";
};

export function search(companies: Company[], rawQuery: string): Hit[] {
  const query = rawQuery.slice(0, MAX_QUERY);
  const q = words(query);

  if (q.length === 0) {
    if (query.trim() !== "") return [];
    return companies
      .map((company): Hit => ({ company, score: 0, via: "name" }))
      .sort((a, b) => a.company.name.localeCompare(b.company.name));
  }

  const hits: Hit[] = [];

  for (const company of companies) {
    const options: Hit[] = [
      { company, score: numberScore(query, company.number), via: "number" },
      { company, score: nameScore(q, company.name), via: "name" },
      // A current name beats an equally good old name.
      { company, score: nameScore(q, company.oldName) - 3, via: "old name" },
    ];
    const best = options.reduce((a, b) => (b.score > a.score ? b : a));
    if (best.score > 0) hits.push(best);
  }
  return hits.sort(
    (a, b) => b.score - a.score || a.company.name.localeCompare(b.company.name),
  );
}

export function closest(
  companies: Company[],
  rawQuery: string,
  limit = 3,
): string[] {
  const q = core(words(rawQuery.slice(0, MAX_QUERY))).join("");
  if (q.length < 3) return [];

  return companies
    .map((c) => {
      const n = core(words(c.name)).join("");
      return {
        name: c.name,
        ratio: distance(q, n.slice(0, q.length + 2)) / q.length,
      };
    })
    .filter((x) => x.ratio <= 0.5)
    .sort((a, b) => a.ratio - b.ratio)
    .slice(0, limit)
    .map((x) => x.name);
}
