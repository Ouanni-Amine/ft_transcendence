type DashboardMetricCardsProps = {
  responses: number;
  percentChange: number | null;
  averagePerDay: number;
  activeForms: number;
  totalForms: number;
  filesReceived: number;
  fileSizeLabel: string;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function responseChangeText(percentChange: number | null) {
  if (percentChange === null) {
    return "No previous data";
  }
  return `${percentChange > 0 ? "+" : ""}${percentChange}% vs last period`;
}

function responseChangeColor(percentChange: number | null) {
  if (percentChange === null || percentChange === 0) {
    return "text-muted-foreground";
  }
  return percentChange > 0 ? "text-success-fg" : "text-danger-fg";
}

export function DashboardMetricCards({
  responses,
  percentChange,
  averagePerDay,
  activeForms,
  totalForms,
  filesReceived,
  fileSizeLabel,
}: DashboardMetricCardsProps) {
  return (
    <dl className="grid w-full grid-cols-1 gap-px overflow-hidden rounded-xl border border-border/60 bg-border/40 sm:grid-cols-2 lg:grid-cols-4">
      
      <div className="flex flex-col justify-between bg-card/60 p-5 backdrop-blur-sm sm:p-6">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Responses</dt>
          <dd className="mt-3 font-mono text-3xl font-medium tracking-tighter text-foreground tabular-nums">
            {formatNumber(responses)}
          </dd>
        </div>
        <p className={`mt-4 text-xs font-medium ${responseChangeColor(percentChange)}`}>
          {responseChangeText(percentChange)}
        </p>
      </div>

      <div className="flex flex-col justify-between bg-card/60 p-5 backdrop-blur-sm sm:p-6">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Average per day</dt>
          <dd className="mt-3 font-mono text-3xl font-medium tracking-tighter text-foreground tabular-nums">
            {averagePerDay.toFixed(1)}
          </dd>
        </div>
        <p className="mt-4 text-xs font-medium text-muted-foreground/60">
          Submissions / day
        </p>
      </div>

      <div className="flex flex-col justify-between bg-card/60 p-5 backdrop-blur-sm sm:p-6">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Active forms</dt>
          <dd className="mt-3 font-mono text-3xl font-medium tracking-tighter text-foreground tabular-nums">
            {formatNumber(activeForms)}
          </dd>
        </div>
        <p className="mt-4 text-xs font-medium text-muted-foreground/80">
          of {formatNumber(totalForms)} total forms
        </p>
      </div>

      <div className="flex flex-col justify-between bg-card/60 p-5 backdrop-blur-sm sm:p-6">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Files received</dt>
          <dd className="mt-3 font-mono text-3xl font-medium tracking-tighter text-foreground tabular-nums">
            {formatNumber(filesReceived)}
          </dd>
        </div>
        <p className="mt-4 text-xs font-medium text-muted-foreground/80">
          {fileSizeLabel} storage used
        </p>
      </div>

    </dl>
  );
}