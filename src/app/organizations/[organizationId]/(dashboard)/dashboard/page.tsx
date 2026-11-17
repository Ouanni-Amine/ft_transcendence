import { DashboardMetricCards } from "@/components/analytics/DashboardMetricCards";
import {
  parseAnalyticsSearchParams,
  resolveAnalyticsFilters,
  type AnalyticsSearchParamsInput,
} from "@/schemas/analytics.schema";
import {
  DashboardAnalyticsInput,
  getFileSummary,
  getFormActivity,
  getFormsSummary,
  getSubmissionBuckets,
  getSubmissionsSummary,
} from "@/server/actions/analytics.actions";
import { connection } from "next/server";

type DashboardPageProps = {
  params: Promise<{
    organizationId: string;
  }>;
  searchParams: Promise<AnalyticsSearchParamsInput>;
};

export default async function DashboardPage({
  params,
  searchParams,
}: DashboardPageProps) {
  const { organizationId } = await params;
  const rawSearchParams = await searchParams;

  await connection();
  const parsedSearchParams = parseAnalyticsSearchParams(rawSearchParams);
  const resolvedFilters = resolveAnalyticsFilters(parsedSearchParams);

  const analyticsInput: DashboardAnalyticsInput = {
    organizationId,
    filters: resolvedFilters,
  };

  const responses = await getSubmissionsSummary(analyticsInput);
  const forms = await getFormActivity(analyticsInput);
  const formsSummary = await getFormsSummary(forms);
  const filesReceived = await getFileSummary(analyticsInput);
  const buckets = await getSubmissionBuckets(analyticsInput)

  console.log(buckets);

  return (
    <div className="flex flex-col space-y-8 pb-10">
      
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-widest text-muted-foreground/70 uppercase">
          <span>Overview</span>
          <span className="text-border-strong">•</span>
          <span>Last {resolvedFilters.dayCount} days</span>
        </div>
        <h1
          id="dashboard-heading"
          className="text-2xl font-medium tracking-tight text-foreground md:text-3xl"
        >
          Dashboard
        </h1>
      </header>

      <DashboardMetricCards
        responses={responses.currentResponses}
        percentChange={responses.percentChange}
        averagePerDay={responses.averageResponsesPerDay}
        activeForms={formsSummary.activeFormsCount}
        totalForms={formsSummary.totalFormsCount}
        filesReceived={filesReceived.fileCount}
        // Added .toFixed(1) and a space to keep the MB format clean
        fileSizeLabel={`${(filesReceived.totalSizeBytes / 1000000).toFixed(1)} MB`}
      />
    </div>
  );
}