import { Command } from "commander";
import { apiFetch, ok } from "../config.js";

export const teamCmd = new Command("team")
  .description("Get team quota and usage info")
  .action(async () => {
    const data = await apiFetch("/team");
    ok(data);
  });
