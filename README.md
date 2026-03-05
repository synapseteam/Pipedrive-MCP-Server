# Pipedrive MCP Server

A [Model Context Protocol](https://modelcontextprotocol.io/) server that connects Claude Desktop to **Pipedrive CRM**. Enables reading and writing deals, leads, contacts, organizations, activities, notes, and pipelines through natural language.

<p>
  <img src="https://img.shields.io/badge/MCP-compatible-blue" alt="MCP Compatible" />
  <img src="https://img.shields.io/badge/Pipedrive-API%20v1-green" alt="Pipedrive API v1" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-blue" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="License" />
</p>

## Features

- **25 tools** covering all core Pipedrive entities
- **Custom field resolution** — hash keys automatically mapped to human-readable names
- **Rate limit handling** — automatic retry on 429 with `Retry-After`
- **Pagination support** — fetch up to 500 items per request
- **Zod validation** on all tool parameters
- **stdio transport** — works with Claude Desktop out of the box

## Quick Start

### 1. Get your Pipedrive API token

Go to **Pipedrive** → **Settings** → **Personal preferences** → **API** and copy your API token.

### 2. Install and build

```bash
git clone https://github.com/synapseteam/Pipedrive-MCP-Server.git
cd pipedrive-mcp-server
npm install
npm run build
```

### 3. Configure Claude Desktop

Add to your `claude_desktop_config.json`:

<details>
<summary>macOS — <code>~/Library/Application Support/Claude/claude_desktop_config.json</code></summary>

```json
{
  "mcpServers": {
    "pipedrive": {
      "command": "node",
      "args": ["/absolute/path/to/pipedrive-mcp-server/dist/index.js"],
      "env": {
        "PIPEDRIVE_API_TOKEN": "your-api-token",
        "PIPEDRIVE_DOMAIN": "your-company"
      }
    }
  }
}
```

</details>

<details>
<summary>Windows — <code>%APPDATA%\Claude\claude_desktop_config.json</code></summary>

```json
{
  "mcpServers": {
    "pipedrive": {
      "command": "node",
      "args": ["C:\\path\\to\\pipedrive-mcp-server\\dist\\index.js"],
      "env": {
        "PIPEDRIVE_API_TOKEN": "your-api-token",
        "PIPEDRIVE_DOMAIN": "your-company"
      }
    }
  }
}
```

</details>

### 4. Restart Claude Desktop

The Pipedrive tools will appear automatically.

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `PIPEDRIVE_API_TOKEN` | Your Pipedrive API token | Yes |
| `PIPEDRIVE_DOMAIN` | Your Pipedrive subdomain (e.g. `mycompany` from `mycompany.pipedrive.com`) | Yes |

## Available Tools

### Deals

| Tool | Description |
|---|---|
| `pipedrive_list_deals` | List deals with filtering by status, pagination, sorting |
| `pipedrive_get_deal` | Get full deal details by ID |
| `pipedrive_search_deals` | Search deals by title |
| `pipedrive_create_deal` | Create a new deal |
| `pipedrive_update_deal` | Update an existing deal |

### Leads

| Tool | Description |
|---|---|
| `pipedrive_list_leads` | List leads with archived/not_archived filter |
| `pipedrive_get_lead` | Get lead details by UUID |
| `pipedrive_search_leads` | Search leads by title |
| `pipedrive_create_lead` | Create a new lead |
| `pipedrive_update_lead` | Update or archive a lead |

### Contacts (Persons)

| Tool | Description |
|---|---|
| `pipedrive_list_persons` | List all contacts |
| `pipedrive_get_person` | Get contact details by ID |
| `pipedrive_search_persons` | Search by name, email, or phone |
| `pipedrive_create_person` | Create a new contact |

### Organizations

| Tool | Description |
|---|---|
| `pipedrive_list_organizations` | List all organizations |
| `pipedrive_get_organization` | Get organization details by ID |
| `pipedrive_search_organizations` | Search organizations by name |

### Activities

| Tool | Description |
|---|---|
| `pipedrive_list_activities` | List activities (calls, meetings, tasks, emails) |
| `pipedrive_get_deal_activities` | Get activities linked to a deal |
| `pipedrive_create_activity` | Create a new activity |

### Notes

| Tool | Description |
|---|---|
| `pipedrive_list_notes` | List notes filtered by deal/person/org |
| `pipedrive_create_note` | Create a note (HTML supported) |

### Pipelines & Stages

| Tool | Description |
|---|---|
| `pipedrive_list_pipelines` | List all pipelines |
| `pipedrive_list_stages` | List stages in a pipeline |
| `pipedrive_get_pipeline_deals` | Get all deals in a pipeline |

## Usage Examples

Once connected, you can ask Claude things like:

> "Show me all open deals worth more than $10,000"

> "Create a new deal called 'Acme Corp Partnership' in the Sales pipeline"

> "Find the contact info for John Smith"

> "What activities are scheduled for this week?"

> "Add a note to deal #42 summarizing today's call"

> "Show me all active leads"

> "Create a lead for the new prospect from the conference"

## Project Structure

```
src/
├── index.ts              # MCP server entry point
├── pipedrive-client.ts   # Pipedrive REST API client
├── types.ts              # TypeScript type definitions
└── tools/
    ├── deals.ts          # Deal tools (5)
    ├── leads.ts          # Lead tools (5)
    ├── persons.ts        # Contact tools (4)
    ├── organizations.ts  # Organization tools (3)
    ├── activities.ts     # Activity tools (3)
    ├── notes.ts          # Note tools (2)
    └── pipelines.ts      # Pipeline & stage tools (3)
```

## Development

```bash
# Run in dev mode (no build needed)
PIPEDRIVE_API_TOKEN=... PIPEDRIVE_DOMAIN=... npm run dev

# Build for production
npm run build

# Test with MCP Inspector
npx @modelcontextprotocol/inspector node dist/index.js
```

## Tech Stack

- **TypeScript** + **Node.js**
- **@modelcontextprotocol/sdk** — MCP server framework
- **axios** — HTTP client
- **zod** — parameter validation
- **tsup** — bundler

## License

MIT
