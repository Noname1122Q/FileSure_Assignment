import { formatCapital, formatDate } from "@/lib/format";
import type { Hit } from "@/lib/search";
import Highlight from "./Highlight";
export default function CompanyCard({
  hit,
  query,
}: {
  hit: Hit;
  query: string;
}) {
  const { company: c, via } = hit;
  const tone = /^active$/i.test(c.status)
    ? "good"
    : /struck|dissolved|liquidat|closed|inactive/i.test(c.status)
      ? "bad"
      : "warn";
  return (
    <li className="card">
      <div className="card-head">
        <h3>
          <Highlight text={c.name} query={query} />
        </h3>
        <span className={`badge ${tone}`}>{c.status || "Unknown"}</span>
      </div>
      {c.oldName && (
        <p className={`old ${via === "old name" ? "old-hit" : ""}`}>
          {via === "old name" ? "Matched old name: " : "Formerly: "}
          <Highlight text={c.oldName} query={query} />
        </p>
      )}
      <dl>
        <div>
          <dt>Company number</dt>
          <dd className="mono">
            <Highlight text={c.number} query={query} />
          </dd>
        </div>
        <div>
          <dt>State</dt>
          <dd>{c.state || "Not available"}</dd>
        </div>
        <div>
          <dt>Incorporated</dt>
          <dd>{formatDate(c.incorporated)}</dd>
        </div>
        <div>
          <dt>Paid-up capital</dt>
          <dd>{formatCapital(c.capital)}</dd>
        </div>
      </dl>
    </li>
  );
}
