import { Command } from "commander";
import { apiFetch, ok } from "../config.js";

export const emailForwardsCmd = new Command("email-forwards").description(
  "Manage email forwards"
);

emailForwardsCmd
  .command("list")
  .description("List all email forwards")
  .option("--page <n>", "Page number", parseInt)
  .option("--per-page <n>", "Results per page", parseInt)
  .action(async (opts) => {
    const data = await apiFetch("/email-forwards", {
      query: { page: opts.page, per_page: opts.perPage },
    });
    ok(data);
  });

emailForwardsCmd
  .command("get <id>")
  .description("Retrieve an email forward by ID")
  .action(async (id) => {
    const data = await apiFetch(`/email-forwards/${id}`);
    ok(data);
  });

emailForwardsCmd
  .command("create")
  .description("Create an email forward")
  .requiredOption("--from <address>", "Source email address")
  .requiredOption("--to <addresses...>", "Destination email address(es)")
  .action(async (opts) => {
    const body = {
      from: opts.from,
      to: opts.to,
    };
    const data = await apiFetch("/email-forwards", { method: "POST", body });
    ok(data);
  });

emailForwardsCmd
  .command("update <id>")
  .description("Update an email forward")
  .option("--to <addresses...>", "New destination email address(es)")
  .action(async (id, opts) => {
    const body: Record<string, unknown> = {};
    if (opts.to) body.to = opts.to;
    const data = await apiFetch(`/email-forwards/${id}`, {
      method: "PUT",
      body,
    });
    ok(data);
  });

emailForwardsCmd
  .command("delete <id>")
  .description("Delete an email forward")
  .action(async (id) => {
    await apiFetch(`/email-forwards/${id}`, { method: "DELETE" });
    ok({ deleted: true, id: Number(id) });
  });
