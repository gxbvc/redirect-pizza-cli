# Plan: Build redirect-pizza-cli

## Overview

Build a TypeScript CLI tool wrapping the [redirect.pizza API](https://redirect.pizza/docs) for managing domain redirects, email forwards, domains, analytics, and team quota.

**API Base URL**: `https://redirect.pizza/api/v1`  
**Auth**: Bearer token (`REDIRECT_PIZZA_API_KEY` from `~/tools/.env`)  
**OpenAPI spec**: `~/tools/redirect-pizza-openapi.yaml`

## API Endpoints to Implement

### Redirects (core feature)
| Method | Endpoint | CLI Command |
|--------|----------|-------------|
| GET | `/redirects` | `redirects list [--page N] [--per-page N]` |
| POST | `/redirects` | `redirects create --source <domain> --destination <url> [--type permanent\|temporary] [--uri-forwarding] [--keep-query-string] [--tags tag1,tag2] [--notes "..."]` |
| GET | `/redirects/{id}` | `redirects get <id>` |
| PUT | `/redirects/{id}` | `redirects update <id> [--destination <url>] [--type permanent\|temporary] [--uri-forwarding] [--keep-query-string]` |
| DELETE | `/redirects/{id}` | `redirects delete <id>` |

Key fields for creating a redirect:
```json
{
  "sources": [{ "url": "example.com", "regex": false }],
  "destination": "https://target.com",
  "redirect_type": "permanent",  // or "temporary"
  "uri_forwarding": true,        // THIS is the path preservation flag
  "keep_query_string": true,
  "tracking": true
}
```

### Domains
| Method | Endpoint | CLI Command |
|--------|----------|-------------|
| GET | `/domains` | `domains list [--page N]` |
| GET | `/domains/{id}` | `domains get <id>` |
| POST | `/domains/{id}/check-dns` | `domains check-dns <id>` |
| POST | `/domains/{id}/apply-dns` | `domains apply-dns <id>` |

Domain responses include `dns.verified`, `dns.required_settings` (the A record to set), and `ssl.active`.

### Email Forwards
| Method | Endpoint | CLI Command |
|--------|----------|-------------|
| GET | `/email-forwards` | `email-forwards list [--page N]` |
| POST | `/email-forwards` | `email-forwards create --from <addr> --to <addr1,addr2>` |
| GET | `/email-forwards/{id}` | `email-forwards get <id>` |
| PUT | `/email-forwards/{id}` | `email-forwards update <id> [--to <addr>]` |
| DELETE | `/email-forwards/{id}` | `email-forwards delete <id>` |

### Analytics
| Method | Endpoint | CLI Command |
|--------|----------|-------------|
| GET | `/analytics/hits` | `analytics hits [--redirect-id ID] [--domain-id ID] [--period day\|week\|month\|year\|all]` |
| GET | `/analytics/time-series` | `analytics time-series [--redirect-id ID] [--period day\|week\|month\|year]` |
| GET | `/analytics/time-series/domains/{id}` | `analytics domain-time-series <id> [--period day\|week\|month]` |
| GET | `/analytics/raw` | `analytics raw [--redirect-id ID] [--domain-id ID] [--page N]` |

### Team
| Method | Endpoint | CLI Command |
|--------|----------|-------------|
| GET | `/team` | `team` |

### Utils (no auth needed)
| Method | Endpoint | CLI Command |
|--------|----------|-------------|
| GET | `/tester?url=<url>` | `test <url>` |
| GET | `/qr?url=<url>` | `qr <url> [--size N] [--format png\|svg]` |

## Project Structure

```
redirect-pizza-cli/
├── bin/redirect-pizza-cli.js    # #!/usr/bin/env node → import "../dist/cli.js"
├── src/
│   ├── cli.ts                   # Commander program, register subcommands
│   ├── config.ts                # Load REDIRECT_PIZZA_API_KEY from .env
│   ├── api.ts                   # HTTP client (fetch wrapper with auth header)
│   └── commands/
│       ├── redirects.ts         # list, create, get, update, delete
│       ├── domains.ts           # list, get, check-dns, apply-dns
│       ├── email-forwards.ts    # list, create, get, update, delete
│       ├── analytics.ts         # hits, time-series, domain-time-series, raw
│       ├── team.ts              # quota info
│       └── utils.ts             # test, qr
├── package.json
├── tsconfig.json
├── .env → ../.env               # Symlink to shared ~/tools/.env
├── .env.example
├── .gitignore
├── AGENTS.md
└── README.md
```

## Credentials

Symlink to shared `~/tools/.env` which already has:
```
REDIRECT_PIZZA_API_KEY=rpa_your_api_key_here
```

## Output Format

Standard `{ok, data}` JSON envelope. All output to stdout, errors to stderr.

```bash
# Success
{"ok": true, "data": { ... }}

# Error  
{"ok": false, "error": "Redirect not found", "code": "NOT_FOUND"}
```

## Implementation Steps

1. Scaffold project (package.json, tsconfig.json, bin/, .gitignore, .env symlink)
2. Implement `config.ts` (dotenv, validate `REDIRECT_PIZZA_API_KEY`)
3. Implement `api.ts` (fetch wrapper: base URL, bearer auth, JSON parsing, error handling)
4. Implement commands in priority order:
   - `redirects` (most important — needed for the triggmagic domain forwarding task)
   - `domains` (needed to check DNS verification status)
   - `team` (simple, good for testing)
   - `analytics`
   - `email-forwards`
   - `utils` (test, qr)
5. Write `cli.ts` (Commander program, register all subcommands)
6. Build, `npm link`, test
7. Write README.md and AGENTS.md
8. Git init, create GitHub repo, register in sync.sh and ~/tools/AGENTS.md

## Usage Examples (what the finished CLI will look like)

```bash
# Create a redirect with path forwarding
redirect-pizza-cli redirects create \
  --source triggmagiccorporate.com \
  --destination https://triggmagic.com \
  --type permanent \
  --uri-forwarding \
  --keep-query-string

# Check what DNS records need to be set
redirect-pizza-cli domains list

# Verify DNS is propagated
redirect-pizza-cli domains check-dns 12345

# View team quota
redirect-pizza-cli team

# Test a redirect
redirect-pizza-cli test https://triggmagiccorporate.com/contact
```

## After Building: Set Up Trigg's Redirects

Once the CLI is built, the workflow for the 4 cold email domains is:

1. Create 4 redirects via `redirect-pizza-cli redirects create` (with `--uri-forwarding` and `--keep-query-string`)
2. Note the required A record IP from the domain response (likely `89.106.200.1`)
3. Update A records via `godaddy-cli dns replace <domain> --type A --name @ --data "89.106.200.1"` for each domain
4. Wait for DNS propagation
5. Verify with `redirect-pizza-cli domains check-dns <id>` and `redirect-pizza-cli test <url>`
