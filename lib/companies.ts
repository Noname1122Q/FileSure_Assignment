import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import Papa from "papaparse";
import { Company } from "./types";

export const getCompanies = cache(async (): Promise<Company[]> => {
  const file = path.join(process.cwd(), "data", "companies.csv");
  const text = (await readFile(file, "utf8")).replace(/^\FEFF/, "");
  const { data, meta } = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });

  const expected = [
    "company_number",
    "name",
    "old_name",
    "state",
    "incorporated",
    "status",
    "paid_up_capital_inr",
  ];
  const missing = expected.filter((column) => !meta.fields?.includes(column));
  if (missing.length)
    throw new Error(`companies.csv has no column for ${missing.join(",")}`);

  return data
    .map((row) => {
      const get = (key: string) => (row[key] ?? "").trim();
      const capital = get("paid_up_capital_inr").replace(/[^0-9.]/g, "");
      return {
        number: get("company_number"),
        name: get("name"),
        oldName: get("old_name"),
        state: get("state"),
        incorporated: get("incorporated"),
        status: get("status"),
        capital: capital === "" ? null : Number(capital),
      };
    })
    .filter((c) => c.name !== "" || c.number !== "");
});
