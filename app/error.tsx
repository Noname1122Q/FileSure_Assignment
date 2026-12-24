"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="wrap">
      <div className="empty">
        <h2>We couldn’t load the company list</h2>
        <p>
          Check that <code>data/companies.csv</code> exists and can be read,
          then try again.
        </p>
        <button className="btn" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
