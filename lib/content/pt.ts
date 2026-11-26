import type { ImageData, RichText } from "@/types/content";

/**
 * Tiny helper for authoring Portable Text in code (sample content + legal
 * fallbacks). Supports **bold** and _italic_ inline marks.
 */
let counter = 0;
const key = () => `s${(counter++).toString(36)}`;

function spans(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).filter(Boolean);
  return parts.map((part) => {
    if (part.startsWith("**")) return { _type: "span", _key: key(), text: part.slice(2, -2), marks: ["strong"] };
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2)
      return { _type: "span", _key: key(), text: part.slice(1, -1), marks: ["em"] };
    return { _type: "span", _key: key(), text: part, marks: [] };
  });
}

type Node =
  | string
  | ["h2" | "h3" | "h4" | "blockquote", string]
  | ["ul" | "ol", string[]]
  | ["callout", { tone?: "info" | "note" | "spoiler"; title?: string; text: string }]
  | ["quote", { quote: string; attribution?: string }]
  | ["image", ImageData]
  | ["gallery", ImageData[]];

export function pt(nodes: Node[]): RichText {
  const out: Record<string, unknown>[] = [];
  for (const node of nodes) {
    if (typeof node === "string") {
      out.push({ _type: "block", _key: key(), style: "normal", markDefs: [], children: spans(node) });
      continue;
    }
    const [kind, value] = node;
    if (kind === "ul" || kind === "ol") {
      for (const item of value as string[]) {
        out.push({
          _type: "block",
          _key: key(),
          style: "normal",
          listItem: kind === "ul" ? "bullet" : "number",
          level: 1,
          markDefs: [],
          children: spans(item),
        });
      }
    } else if (kind === "callout") {
      out.push({ _type: "callout", _key: key(), ...(value as object) });
    } else if (kind === "quote") {
      out.push({ _type: "pullQuote", _key: key(), ...(value as object) });
    } else if (kind === "image") {
      out.push({ _type: "accessibleImage", _key: key(), ...(value as ImageData) });
    } else if (kind === "gallery") {
      out.push({ _type: "gallery", _key: key(), images: (value as ImageData[]).map((image) => ({ _key: key(), ...image })) });
    } else {
      out.push({ _type: "block", _key: key(), style: kind, markDefs: [], children: spans(value as string) });
    }
  }
  return out as unknown as RichText;
}
