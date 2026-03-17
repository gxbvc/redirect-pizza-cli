import { Command } from "commander";
import { apiFetch, ok, fail } from "../config.js";

export const redirectsCmd = new Command("redirects").description(
  "Manage URL redirects"
);

redirectsCmd
  .command("list")
  .description("List all redirects")
  .option("--page <n>", "Page number", parseInt)
  .option("--per-page <n>", "Results per page (max 100)", parseInt)
  .action(async (opts) => {
    const data = await apiFetch("/redirects", {
      query: { page: opts.page, per_page: opts.perPage },
    });
    ok(data);
  });

redirectsCmd
  .command("get <id>")
  .description("Retrieve a redirect by ID")
  .action(async (id) => {
    const data = await apiFetch(`/redirects/${id}`);
    ok(data);
  });

redirectsCmd
  .command("create")
  .description("Create a new redirect")
  .requiredOption("--source <domains...>", "Source domain(s) to redirect from")
  .requiredOption("--destination <url>", "Destination URL")
  .option("--type <type>", "Redirect type", "permanent")
  .option("--uri-forwarding", "Forward the URI path", false)
  .option("--keep-query-string", "Forward query string", false)
  .option("--no-tracking", "Disable analytics tracking")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--notes <notes>", "Notes about the redirect")
  .option("--merge", "Merge with existing redirect if same destination")
  .option("--upsert", "Update existing redirect if source already exists")
  .action(async (opts) => {
    const body: Record<string, unknown> = {
      sources: opts.source,
      destination: opts.destination,
      redirect_type: opts.type,
      uri_forwarding: opts.uriForwarding,
      keep_query_string: opts.keepQueryString,
      tracking: opts.tracking,
    };
    if (opts.tags) body.tags = opts.tags.split(",");
    if (opts.notes) body.notes = opts.notes;
    if (opts.merge !== undefined) body.merge = opts.merge;
    if (opts.upsert !== undefined) body.upsert = opts.upsert;

    const data = await apiFetch("/redirects", { method: "POST", body });
    ok(data);
  });

redirectsCmd
  .command("update <id>")
  .description("Update an existing redirect")
  .option("--destination <url>", "New destination URL")
  .option("--type <type>", "Redirect type")
  .option("--uri-forwarding", "Forward the URI path")
  .option("--no-uri-forwarding", "Disable URI path forwarding")
  .option("--keep-query-string", "Forward query string")
  .option("--no-keep-query-string", "Disable query string forwarding")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--notes <notes>", "Notes about the redirect")
  .action(async (id, opts) => {
    const body: Record<string, unknown> = {};
    if (opts.destination) body.destination = opts.destination;
    if (opts.type) body.redirect_type = opts.type;
    if (opts.uriForwarding !== undefined)
      body.uri_forwarding = opts.uriForwarding;
    if (opts.keepQueryString !== undefined)
      body.keep_query_string = opts.keepQueryString;
    if (opts.tags) body.tags = opts.tags.split(",");
    if (opts.notes !== undefined) body.notes = opts.notes;

    const data = await apiFetch(`/redirects/${id}`, { method: "PUT", body });
    ok(data);
  });

redirectsCmd
  .command("delete <id>")
  .description("Delete a redirect")
  .action(async (id) => {
    await apiFetch(`/redirects/${id}`, { method: "DELETE" });
    ok({ deleted: true, id: Number(id) });
  });
