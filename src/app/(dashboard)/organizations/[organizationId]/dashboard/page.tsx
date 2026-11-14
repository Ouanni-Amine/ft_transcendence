import { parseAnalyticsSearchParams, resolveAnalyticsFilters, type AnalyticsSearchParamsInput } from "@/schemas/analytics.schema";
import { DashboardAnalyticsInput } from "@/server/services/analytics.service";

type DashboardPageProps = {
  params: Promise<{
    organizationId: string;
  }>;
  searchParams: Promise<AnalyticsSearchParamsInput>;
};

export default async function DashboardPage({
  params, searchParams
}: DashboardPageProps) {

  const { organizationId } = await params;
  const rawSearchParams = await searchParams;

  const parsedSearchParams = parseAnalyticsSearchParams(rawSearchParams);
  const resolvedFilters = resolveAnalyticsFilters(parsedSearchParams);

  const analyticsInput: DashboardAnalyticsInput = {
        organizationId,
        filters: resolvedFilters
  }
  
  return (
    <section aria-labelledby="dashboard-heading">
      <p className="text-xs font-medium text-muted-foreground">Overview</p>
      <h1 id="dashboard-heading" className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
        Dashboard
      </h1>
    </section>
  );
}
