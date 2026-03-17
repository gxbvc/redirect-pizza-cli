import { Command } from "commander";
import { apiFetch, ok } from "../config.js";

export const analyticsCmd = new Command("analytics").description(
  "View redirect analytics (beta)"
);

analyticsCmd
  .command("hits")
  .description("Get total hit counts")
  .option("--redirect-id <id>", "Filter by redirect ID")
  .option("--domain-id <id>", "Filter by domain ID")
  .option(
    "--period <period>",
    "Time period: day, week, month, year, all",
    "month"
  )
  .action(async (opts) => {
    const data = await apiFetch("/analytics/hits", {
      query: {
        redirect_id: opts.redirectId,
        domain_id: opts.domainId,
        period: opts.period,
      },
    });
    ok(data);
  });

analyticsCmd
  .command("time-series")
  .description("Get time series analytics data")
  .option("--redirect-id <id>", "Filter by redirect ID")
  .option("--domain-id <id>", "Filter by domain ID")
  .option("--period <period>", "Time period: day, week, month, year", "month")
  .action(async (opts) => {
    const data = await apiFetch("/analytics/time-series", {
      query: {
        redirect_id: opts.redirectId,
        domain_id: opts.domainId,
        period: opts.period,
      },
    });
    ok(data);
  });

analyticsCmd
  .command("dimensions <dimension>")
  .description(
    "Get analytics by dimension (source, country, device, os, browser)"
  )
  .option("--redirect-id <id>", "Filter by redirect ID")
  .option("--domain-id <id>", "Filter by domain ID")
  .option("--period <period>", "Time period", "month")
  .action(async (dimension, opts) => {
    const data = await apiFetch(`/analytics/dimensions/${dimension}`, {
      query: {
        redirect_id: opts.redirectId,
        domain_id: opts.domainId,
        period: opts.period,
      },
    });
    ok(data);
  });

analyticsCmd
  .command("raw")
  .description("List raw analytics hits")
  .option("--redirect-id <id>", "Filter by redirect ID")
  .option("--domain-id <id>", "Filter by domain ID")
  .option("--cursor <cursor>", "Pagination cursor")
  .action(async (opts) => {
    const data = await apiFetch("/analytics/raw", {
      query: {
        redirect_id: opts.redirectId,
        domain_id: opts.domainId,
        cursor: opts.cursor,
      },
    });
    ok(data);
  });
