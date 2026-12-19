# n8n-nodes-fevio

[n8n](https://n8n.io) community node for the Fevio company data API: UK companies (fevio.co.uk), Romanian companies (fevio.ro) and the other European countries on fevio.co.

## Install

In n8n: **Settings › Community Nodes › Install**, package name `n8n-nodes-fevio`.

## Credentials

**Fevio API**

- **API Key**: create one in your Fevio account under **Account › API keys** (starts with `hf_`).
- **Site**: UK (fevio.co.uk), Romania (fevio.ro) or Europe (fevio.co).

The credential test calls `GET /credits`, which is free.

## Operations

| Operation | Endpoint | Notes |
|---|---|---|
| Get Company | `GET /companies/{number}` | UK company number (`00445790`), Romanian CUI (`1590082`), or `cc:id` on fevio.co (`ro:1590082`) |
| Search Companies | `GET /companies/search` | Options: page, per page (max 25), status; country (fevio.co); county / `judet` (fevio.ro) |

The node returns the API answer as is: `cost`, `credits` and `data`. Each call spends credits; see the site's docs for prices.

The public API has no watchlist or list endpoints, so the node has none. For the other endpoints (financials, officers, owners, score, screening and more), use an HTTP Request node with the same credential, or the `fevio` npm package in a Code node.

## Development

```sh
npm ci --ignore-scripts
npm run build
npm test        # mocked n8n context, never calls the API
```

Uses the folder layout of n8n-nodes-starter (`credentials/`, `nodes/`, `icons/`), built with plain `tsc`.

## Licence

MIT
