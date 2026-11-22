// import "dotenv/config";
// import { resolveAnalyticsFilters } from "@/schemas/analytics.schema";
// import { DashboardAnalyticsInput, getLatestSubmissions } from "@/server/services/analytics.service";

// async function main() {
//     const args: DashboardAnalyticsInput = {
//         organizationId: "seed-analytics-org",
//         filters: resolveAnalyticsFilters({
//             range: "30d",
//             formId: null,
//         })
//     }

//     const submissions = await getLatestSubmissions(args);

//     console.log(submissions);
// }

// main().catch(console.error);