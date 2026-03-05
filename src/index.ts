import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { PipedriveClient } from "./pipedrive-client.js";
import { registerDealTools } from "./tools/deals.js";
import { registerPersonTools } from "./tools/persons.js";
import { registerOrganizationTools } from "./tools/organizations.js";
import { registerActivityTools } from "./tools/activities.js";
import { registerNoteTools } from "./tools/notes.js";
import { registerPipelineTools } from "./tools/pipelines.js";
import { registerLeadTools } from "./tools/leads.js";

const apiToken = process.env.PIPEDRIVE_API_TOKEN;
const domain = process.env.PIPEDRIVE_DOMAIN;

if (!apiToken || !domain) {
  console.error("Missing required environment variables: PIPEDRIVE_API_TOKEN, PIPEDRIVE_DOMAIN");
  process.exit(1);
}

const server = new McpServer({
  name: "pipedrive",
  version: "1.0.0",
});

const client = new PipedriveClient(apiToken, domain);

registerDealTools(server, client);
registerPersonTools(server, client);
registerOrganizationTools(server, client);
registerActivityTools(server, client);
registerNoteTools(server, client);
registerPipelineTools(server, client);
registerLeadTools(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
