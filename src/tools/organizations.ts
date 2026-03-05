import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerOrganizationTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_organizations",
    "List organizations with optional pagination",
    {
      start: z.number().optional().default(0),
      limit: z.number().max(500).optional().default(100),
      sort: z.string().optional(),
      filter_id: z.number().optional(),
    },
    async ({ start, limit, sort, filter_id }) => {
      const resp = await client.listOrganizations({ start, limit, sort, filter_id });
      const fields = await client.getFieldDefinitions("organization");
      const orgs = (resp.data || []).map((o: any) => client.resolveCustomFields(o, fields));
      return {
        content: [{ type: "text", text: JSON.stringify({ organizations: orgs, pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_get_organization",
    "Get organization details by ID",
    {
      org_id: z.number().describe("Organization ID"),
    },
    async ({ org_id }) => {
      const resp = await client.getOrganization(org_id);
      const fields = await client.getFieldDefinitions("organization");
      const org = client.resolveCustomFields(resp.data, fields);
      return {
        content: [{ type: "text", text: JSON.stringify(org, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_search_organizations",
    "Search organizations by name",
    {
      term: z.string().describe("Search term"),
      start: z.number().optional().default(0),
      limit: z.number().optional().default(50),
    },
    async ({ term, start, limit }) => {
      const resp = await client.searchOrganizations({ term, start, limit });
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );
}
