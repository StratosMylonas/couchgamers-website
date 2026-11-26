/**
 * Greek → Latin slugs (based on ELOT 743 / common Greek web practice) so that
 * URLs stay readable and shareable: "Η ιστορία του Steam" → "i-istoria-tou-steam".
 */
const DIGRAPHS: [RegExp, string][] = [
  [/ου/g, "ou"],
  [/αυ(?=[θκξπστφχψ]|$)/g, "af"],
  [/αυ/g, "av"],
  [/ευ(?=[θκξπστφχψ]|$)/g, "ef"],
  [/ευ/g, "ev"],
  [/ηυ/g, "iv"],
  [/γγ/g, "ng"],
  [/γκ/g, "gk"],
  [/γξ/g, "nx"],
  [/γχ/g, "nch"],
  [/μπ/g, "mp"],
  [/ντ/g, "nt"],
];

const LETTERS: Record<string, string> = {
  α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k",
  λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t",
  υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o",
};

export function stripDiacritics(input: string): string {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function slugify(input: string, maxLength = 96): string {
  let s = stripDiacritics(input.toLowerCase());
  for (const [pattern, replacement] of DIGRAPHS) s = s.replace(pattern, replacement);
  s = s.replace(/[α-ως]/g, (ch) => LETTERS[ch] ?? "");
  return s
    .replace(/&/g, "-and-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

/** Case- and accent-insensitive comparison key, used for search. */
export function searchKey(input: string): string {
  return stripDiacritics(input.toLowerCase()).replace(/ς/g, "σ");
}
