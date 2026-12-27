# redirect-pizza-cli

CLI for managing [redirect.pizza](https://redirect.pizza) domain redirects, email forwards, analytics, and DNS.

## Setup

Requires `REDIRECT_PIZZA_API_KEY` in `.env` (symlinked to `~/tools/.env`).

## Commands

### Redirects

```bash
redirect-pizza-cli redirects list [--page N] [--per-page N]
redirect-pizza-cli redirects get <id>
redirect-pizza-cli redirects create --source <domain> [--source <domain2>] --destination <url> [--type permanent|temporary] [--uri-forwarding] [--keep-query-string] [--tags tag1,tag2] [--notes "..."] [--merge] [--upsert]
redirect-pizza-cli redirects update <id> [--destination <url>] [--type permanent|temporary] [--uri-forwarding] [--keep-query-string] [--tags tag1,tag2] [--notes "..."]
redirect-pizza-cli redirects delete <id>
```

### Domains

```bash
redirect-pizza-cli domains list [--page N] [--per-page N]
redirect-pizza-cli domains get <id>
redirect-pizza-cli domains check-dns <id>     # Force DNS propagation check
redirect-pizza-cli domains apply-dns <id>     # Apply automatic DNS (if available)
```

### Email Forwards

```bash
redirect-pizza-cli email-forwards list [--page N]
redirect-pizza-cli email-forwards get <id>
redirect-pizza-cli email-forwards create --from <addr> --to <addr1> [--to <addr2>]
redirect-pizza-cli email-forwards update <id> [--to <addr>]
redirect-pizza-cli email-forwards delete <id>
```

### Analytics

```bash
redirect-pizza-cli analytics hits [--redirect-id ID] [--domain-id ID] [--period day|week|month|year|all]
redirect-pizza-cli analytics time-series [--redirect-id ID] [--domain-id ID] [--period day|week|month|year]
redirect-pizza-cli analytics dimensions <dimension> [--redirect-id ID] [--period month]
redirect-pizza-cli analytics raw [--redirect-id ID] [--domain-id ID] [--cursor <cursor>]
```

### Team

```bash
redirect-pizza-cli team
```

### Utils (no auth required)

```bash
redirect-pizza-cli test <url>           # Test redirect chain
redirect-pizza-cli qr <url> [--size N] [--format png|svg]  # Get QR code URL
```

## Response Format

All commands return a wrapper object:

- Success: `{"ok": true, "data": ...}`
- Error: `{"ok": false, "error": "...", "code": "..."}`

### `domains list`
Returns an object (not a plain array). `data` is paginated and contains a nested `data` array:

```json
{
  "ok": true,
  "data": {
    "data": [
      {
        "id": 764527338,
        "fqdn": "triggeventmagic.com",
        "is_root_domain": true,
        "dns": {
          "verified": true,
          "required_settings": [{"type": "A", "name": "@", "value": "89.106.200.1"}],
          "automatic_dns": {"available": false, "apply_url": null}
        },
        "ssl": {"active": true},
        "created_at": "2026-03-17T13:26:34+00:00",
        "updated_at": "2026-03-23T02:18:14+00:00"
      }
    ],
    "links": {"first": "https://redirect.pizza/api/v1/domains?page=1", "next": null},
    "meta": {"current_page": 1, "per_page": 20, "total": 4, "last_page": 1}
  }
}
```

## Notes

- Creating redirects with the same destination auto-merges them into one redirect with multiple sources
- After creating a redirect, set the domain's A record to `89.106.200.1` and wait for DNS verification + SSL provisioning
- Use `domains check-dns <id>` to force a DNS re-check
- SSL certificates are provisioned automatically once DNS verifies
