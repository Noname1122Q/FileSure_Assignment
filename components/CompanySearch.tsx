"use client";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { closest, MAX_QUERY, search, words } from "@/lib/search";
import type { Company } from "@/lib/types";
import CompanyCard from "./CompanyCard";
const PAGE = 20;
type Props = {
  companies: Company[];
  initial: { q: string; state: string; status: string };
};
const unique = (list: string[]) => [...new Set(list.filter(Boolean))].sort();
export default function CompanySearch({ companies, initial }: Props) {
  const [query, setQuery] = useState(initial.q.slice(0, MAX_QUERY));
  const [state, setState] = useState(initial.state);
  const [status, setStatus] = useState(initial.status);
  const [shown, setShown] = useState(PAGE);
  const [trimmed, setTrimmed] = useState(initial.q.length > MAX_QUERY);
  const input = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query);
  const states = useMemo(
    () => unique(companies.map((c) => c.state)),
    [companies],
  );
  const statuses = useMemo(
    () => unique(companies.map((c) => c.status)),
    [companies],
  );
  const all = useMemo(() => search(companies, deferred), [companies, deferred]);
  const hits = all.filter(
    ({ company: c }) =>
      (!state || c.state === state) && (!status || c.status === status),
  );
  // Keep the address bar in step, so a search can be shared or refreshed.
  useEffect(() => {
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (state) p.set("state", state);
    if (status) p.set("status", status);
    const s = p.toString();
    window.history.replaceState(
      null,
      "",
      s ? `?${s}` : window.location.pathname,
    );
  }, [query, state, status]);
  function type(value: string) {
    setTrimmed(value.length > MAX_QUERY);
    setQuery(value.slice(0, MAX_QUERY));
    setShown(PAGE);
  }
  function choose(set: (v: string) => void, value: string) {
    set(value);
    setShown(PAGE);
  }
  function clearFilters() {
    setState("");
    setStatus("");
    setShown(PAGE);
  }
  const filtered = Boolean(state || status);
  const hasWords = words(deferred).length > 0;
  const examples = companies.slice(0, 3);
  return (
    <main>
      <section className="hero">
        <div className="wrap narrow">
          <h1>
            Find any company, <span>even misspelt.</span>
          </h1>
          <p className="lead">Search by name, old name or company number.</p>
          <form
            className="searchbox"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              input.current?.blur();
            }}
          >
            <label htmlFor="q" className="sr">
              Company name, old name or company number
            </label>
            <input
              id="q"
              ref={input}
              type="text"
              value={query}
              onChange={(e) => type(e.target.value)}
              placeholder="Company name or number"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
            />
            {query && (
              <button
                type="button"
                className="clear"
                onClick={() => {
                  type("");
                  input.current?.focus();
                }}
              >
                Clear
              </button>
            )}
          </form>
          {trimmed && (
            <p className="note" role="status">
              That was long. We searched the first
              {MAX_QUERY} characters.
            </p>
          )}
          {!query && examples.length > 0 && (
            <div className="chips">
              <span>Try</span>
              {examples.map((c) => (
                <button
                  key={c.number}
                  type="button"
                  onClick={() => type(c.name)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="wrap results" aria-label="Results">
        <div className="filters">
          <label>
            State
            <select
              value={state}
              onChange={(e) => choose(setState, e.target.value)}
            >
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select
              value={status}
              onChange={(e) => choose(setStatus, e.target.value)}
            >
              <option value="">All statuses</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {filtered && (
            <button type="button" className="link" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        <p className="count" aria-live="polite">
          {hits.length} {hits.length === 1 ? "company" : "companies"}
          {hasWords ? ", best match first" : ", A to Z"}
        </p>
        {hits.length > 0 ? (
          <>
            <ul className="list">
              {hits.slice(0, shown).map((hit, i) => (
                <CompanyCard
                  key={`${hit.company.number}-${i}`}
                  hit={hit}
                  query={deferred}
                />
              ))}
            </ul>
            {hits.length > shown && (
              <button
                type="button"
                className="btn outline more"
                onClick={() => setShown(shown + PAGE)}
              >
                Show more ({hits.length - shown} left)
              </button>
            )}
          </>
        ) : (
          <NoMatch
            query={deferred}
            hidden={filtered ? all.length : 0}
            suggestions={all.length === 0 ? closest(companies, deferred) : []}
            onClearFilters={clearFilters}
            onClearSearch={() => {
              type("");
              input.current?.focus();
            }}
            onPick={type}
          />
        )}
      </section>
    </main>
  );
}
function NoMatch(props: {
  query: string;
  hidden: number;
  suggestions: string[];
  onClearFilters: () => void;
  onClearSearch: () => void;
  onPick: (name: string) => void;
}) {
  const { query, hidden, suggestions } = props;
  if (hidden > 0) {
    return (
      <div className="empty">
        <h2>No match with these filters</h2>
        <p>
          {hidden} {hidden === 1 ? "company matches" : "companies match"}{" "}
          without them.
        </p>
        <button type="button" className="btn" onClick={props.onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }
  const onlySymbols = query.trim() !== "" && words(query).length === 0;
  return (
    <div className="empty">
      <h2>
        {onlySymbols ? "Type some letters or numbers" : "No company found"}
      </h2>
      {query && <p className="typed">You searched for “{query}”</p>}
      {suggestions.length > 0 && (
        <div className="chips">
          <span>Did you mean</span>
          {suggestions.map((name, i) => (
            <button
              key={`${name}-${i}`}
              type="button"
              onClick={() => props.onPick(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <ul>
        <li>Use just one or two distinctive words from the name.</li>
        <li>Leave out “Private Limited” or “LLP”.</li>
        <li>Try the company number, or a name it used before.</li>
      </ul>
      <button type="button" className="btn" onClick={props.onClearSearch}>
        Start a new search
      </button>
    </div>
  );
}
