import { Command } from "commander";
import { apiFetch, ok } from "../config.js";

export const testCmd = new Command("test")
  .description("Test a URL redirect chain (no auth required)")
  .argument("<url>", "URL to test")
  .action(async (url) => {
    const data = await apiFetch("/tester", {
      query: { url },
      noAuth: true,
    });
    ok(data);
  });

export const qrCmd = new Command("qr")
  .description("Generate a QR code for a URL (no auth required)")
  .argument("<url>", "URL to encode")
  .option("--size <n>", "Size in pixels", "300")
  .option("--format <fmt>", "Output format: png or svg", "png")
  .action(async (url, opts) => {
    // QR endpoint returns an image, not JSON
    const params = new URLSearchParams({
      url,
      size: opts.size,
      format: opts.format,
    });
    const fullUrl = `https://redirect.pizza/api/v1/qr?${params}`;
    console.log(
      JSON.stringify(
        { ok: true, data: { url: fullUrl, size: opts.size, format: opts.format } },
        null,
        2
      )
    );
  });
