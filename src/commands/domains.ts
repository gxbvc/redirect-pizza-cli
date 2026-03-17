import { Command } from "commander";
import { apiFetch, ok } from "../config.js";

export const domainsCmd = new Command("domains").description(
  "Manage domains"
);

domainsCmd
  .command("list")
  .description("List all domains")
  .option("--page <n>", "Page number", parseInt)
  .option("--per-page <n>", "Results per page", parseInt)
  .action(async (opts) => {
    const data = await apiFetch("/domains", {
      query: { page: opts.page, per_page: opts.perPage },
    });
    ok(data);
  });

domainsCmd
  .command("get <id>")
  .description("Retrieve a domain by ID")
  .action(async (id) => {
    const data = await apiFetch(`/domains/${id}`);
    ok(data);
  });

domainsCmd
  .command("check-dns <id>")
  .description("Force DNS propagation check for a domain")
  .action(async (id) => {
    const data = await apiFetch(`/domains/${id}/check-dns`, {
      method: "POST",
    });
    ok(data);
  });

domainsCmd
  .command("apply-dns <id>")
  .description("Apply automatic DNS configuration for a domain")
  .action(async (id) => {
    const data = await apiFetch(`/domains/${id}/automatic-dns`, {
      method: "POST",
    });
    ok(data);
  });
