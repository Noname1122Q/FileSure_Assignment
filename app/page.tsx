import CompanySearch from "@/components/CompanySearch";
import { getCompanies } from "@/lib/companies";

type Params = Promise<{ [key: string]: string | string[] | undefined }>;
export default async function Page({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const one = (key: string) => {
    const v = params[key];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };
  return (
    <CompanySearch
      companies={await getCompanies()}
      initial={{ q: one("q"), state: one("state"), status: one("status") }}
    />
  );
}
