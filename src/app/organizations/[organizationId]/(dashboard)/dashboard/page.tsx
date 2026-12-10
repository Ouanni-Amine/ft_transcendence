import { DashboardMetricCards } from "@/components/analytics/DashboardMetricCards";
import { DashboardActivityTables } from "@/components/analytics/DashboardActivityTables";
import { DashboardRealtimeRefresh } from "@/components/analytics/DashboardRealtimeRefresh";
import ResponsesOverTimeChart from "@/components/analytics/ResponsesOverTimeChart";
import {
  parseAnalyticsSearchParams,
  resolveAnalyticsFilters,
  type AnalyticsSearchParamsInput,
} from "@/schemas/analytics.schema";
import {
  type DashboardAnalyticsInput,
  getFormActivity,
  getFormsSummary,
  getLatestSubmissions,
  getOrganizationForms,
  getSubmissionBuckets,
  getSubmissionsSummary,
} from "@/server/actions/analytics.actions";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import DateRangePicker from "@/components/analytics/DateRangePicker";
import FormFilter from "@/components/analytics/FormFilter";
import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";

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
  const userId = await getCurrentUserId();

  if (!userId) redirect("/login");
  if (!(await isOrganizationMember(userId, organizationId))) {
    redirect("/organizations");
  }

  const parsedSearchParams = parseAnalyticsSearchParams(rawSearchParams);
  const resolvedFilters = resolveAnalyticsFilters(parsedSearchParams);

  const analyticsInput: DashboardAnalyticsInput = {
    organizationId,
    filters: resolvedFilters,
  };

  const responses = await getSubmissionsSummary(analyticsInput);
  const forms = await getFormActivity(analyticsInput);
  const organizationForms = await getOrganizationForms(organizationId);
  const formsSummary = await getFormsSummary(forms);
  const chartData = await getSubmissionBuckets(analyticsInput);
  const latestSubmissions = await getLatestSubmissions(analyticsInput);

return (
    <div className="flex flex-col space-y-5 pb-6">
      <DashboardRealtimeRefresh organizationId={organizationId} />

      <header className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-widest text-muted-foreground/70 uppercase">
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
        </div>

        <div className="self-start sm:self-auto">
          <Suspense
            fallback={
              <div className="h-8 w-36 animate-pulse rounded-md bg-secondary/40" />
            }
          >
            <div className="flex gap-2">
              <FormFilter
              forms={organizationForms}
              selectedFormId={resolvedFilters.formId}
            />
            <DateRangePicker
              range={parsedSearchParams.range}
              from={parsedSearchParams.from}
              to={parsedSearchParams.to}
            />
            </div>
          </Suspense>
        </div>
      </header>

      <DashboardMetricCards
        responses={responses.currentResponses}
        percentChange={responses.percentChange}
        averagePerDay={responses.averageResponsesPerDay}
        activeForms={formsSummary.activeFormsCount}
        totalForms={formsSummary.totalFormsCount}
      />

      <ResponsesOverTimeChart data={chartData} />

      <DashboardActivityTables
        organizationId={organizationId}
        topForms={formsSummary.topForms}
        latestSubmissions={latestSubmissions}
      />
    </div>
  );
}
