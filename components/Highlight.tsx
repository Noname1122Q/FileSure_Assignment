import { words } from "@/lib/search";
/** Marks the parts of a name that were typed exactly. Misspelt words stay unmarked. */
export default function Highlight({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  const terms = words(query).filter((w) => w.length > 1);
  if (terms.length === 0) return <>{text}</>;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return (
    <>{parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>
  );
}
