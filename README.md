# redirect-pizza-cli

CLI for managing [redirect.pizza](https://redirect.pizza) domain redirects, email forwards, analytics, and DNS.

## Install

```bash
npm install
npm run build
npm link
```

## Configuration

Set `REDIRECT_PIZZA_API_KEY` in `.env`:

```bash
cp .env.example .env
# Edit .env with your API key from https://redirect.pizza dashboard → More → API
```

## Usage

```bash
# List all redirects
redirect-pizza-cli redirects list

# Create a redirect with path forwarding
redirect-pizza-cli redirects create \
  --source example.com \
  --destination https://target.com \
  --type permanent \
  --uri-forwarding \
  --keep-query-string

# Check domain DNS status
redirect-pizza-cli domains list
redirect-pizza-cli domains check-dns <domain-id>

# Test a redirect
redirect-pizza-cli test https://example.com/path

# View team quota
redirect-pizza-cli team
```

See `AGENTS.md` for full command reference.

## License

MIT
