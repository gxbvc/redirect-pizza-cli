import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, "..", ".env") });

const BASE_URL = "https://redirect.pizza/api/v1";

function getApiKey(): string {
  const key = process.env.REDIRECT_PIZZA_API_KEY;
  if (!key) {
    console.error(
      JSON.stringify({
        ok: false,
        error: "Missing REDIRECT_PIZZA_API_KEY in .env. See .env.example.",
        code: "AUTH_MISSING",
      })
    );
    process.exit(1);
  }
  return key;
}

export function ok(data: unknown) {
  console.log(JSON.stringify({ ok: true, data }, null, 2));
}

export function fail(error: string, code?: string) {
  console.error(
    JSON.stringify({ ok: false, error, code: code ?? "ERROR" }, null, 2)
  );
  process.exit(1);
}

export async function apiFetch(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
    noAuth?: boolean;
  } = {}
): Promise<unknown> {
  const { method = "GET", body, query, noAuth } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (!noAuth) {
    headers["Authorization"] = `Bearer ${getApiKey()}`;
  }

  let url = `${BASE_URL}${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined) params.set(k, String(v));
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const json = await res.json();

  if (!res.ok) {
    const msg =
      (json as any)?.message || (json as any)?.error || res.statusText;
    const code = (json as any)?.code || `HTTP_${res.status}`;
    fail(msg, code);
  }

  return json;
}
