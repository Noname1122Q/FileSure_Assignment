# Company search

People rarely type a company's name the way it is registered. This page searches a list of companies and finds the right one anyway. It is styled after filesure.in and uses made-up data. No login, database or environment variables are needed.

## Quick start

You need Node.js 22 or later.

1. Put your file at `data/companies.csv`.
2. Run:

```bash
npm install
npm run dev
```

3. Open http://localhost:3000.

No CSV yet? `node scripts/sample-data.mjs` writes 600 made-up rows. It will not overwrite an existing file.

## Commands

| Command         | What it does                 |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm test`      | Run the search checks        |
| `npm run build` | Make a production build      |
| `npm start`     | Serve the production build   |

## Data format

The first line of the CSV must contain these column names:

```
company_number,name,old_name,state,incorporated,status,paid_up_capital_inr
```

- Dates may be `YYYY-MM-DD` or `DD-MM-YYYY`. Anything else is shown as written.
- State and status filter options come from the file.
- A missing column shows an error page.

## Features

- Search by name, old name or company number
- Tolerates spelling mistakes, swapped letters, a missing space and a missing or wrong "Private Limited" / "LLP"
- Filter by state and status
- Cards show number, old name, state, incorporation date, status and paid-up capital, to tell similar companies apart
- When nothing matches: close names, tips and a way to clear filters
- Long input is cut to 100 characters, with a notice
- Search and filters are kept in the URL, so a search can be shared
- Layout adapts to phones and laptops

## How search works

Each company is scored against what you type, and the best match comes first.

- Words of 4 to 7 letters may have one mistake, and longer words two. Words under 4 letters get no typo allowance.
- With three or more words, one may match nothing.
- A current name ranks above an equally good old name.
- Company numbers can be partial or slightly mistyped.

The logic is in `lib/search.ts`.

## Project layout

```
app/            page, layout, loading and error screens, styles
components/     search box and filters, result card, highlighting
lib/            CSV loading, search, formatting, types
scripts/        search checks, sample data generator
data/           companies.csv (you provide this)
```

## Limits

- All rows are sent to the browser and searched there. This suits hundreds of companies; for many thousands, move the search to the server.
- There is no company detail page.
- Colours were estimated from a screenshot of filesure.in.

## Deploying

Run `npm run build`, then `npm start`. Make sure `data/companies.csv` is deployed with the app.
