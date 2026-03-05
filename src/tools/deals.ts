import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerDealTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_deals",
    "List deals with optional filtering and pagination",
    {
      status: z.enum(["open", "won", "lost", "all_not_deleted"]).optional().default("all_not_deleted"),
      limit: z.number().max(500).optional().default(100),
      start: z.number().optional().default(0),
      sort: z.string().optional(),
      filter_id: z.number().optional(),
    },
    async ({ status, limit, start, sort, filter_id }) => {
      const resp = await client.listDeals({ status, limit, start, sort, filter_id });
      const fields = await client.getFieldDefinitions("deal");
      const deals = (resp.data || []).map((d: any) => client.resolveCustomFields(d, fields));
      return {
        content: [{ type: "text", text: JSON.stringify({ deals, pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_get_deal",
    "Get detailed information about a deal by ID",
    {
      deal_id: z.number().describe("Deal ID"),
    },
    async ({ deal_id }) => {
      const resp = await client.getDeal(deal_id);
      const fields = await client.getFieldDefinitions("deal");
      const deal = client.resolveCustomFields(resp.data, fields);
      return {
        content: [{ type: "text", text: JSON.stringify(deal, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_search_deals",
    "Search deals by title",
    {
      term: z.string().describe("Search term"),
      status: z.enum(["open", "won", "lost"]).optional(),
      start: z.number().optional().default(0),
      limit: z.number().optional().default(50),
    },
    async ({ term, status, start, limit }) => {
      const resp = await client.searchDeals({ term, status, start, limit });
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_create_deal",
    "Create a new deal",
    {
      title: z.string().describe("Deal title (required)"),
      value: z.number().optional(),
      currency: z.string().optional(),
      person_id: z.number().optional(),
      org_id: z.number().optional(),
      pipeline_id: z.number().optional(),
      stage_id: z.number().optional(),
      status: z.enum(["open", "won", "lost"]).optional(),
      expected_close_date: z.string().optional().describe("Format: YYYY-MM-DD"),
    },
    async (params) => {
      const resp = await client.createDeal(params);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_update_deal",
    "Update an existing deal",
    {
      deal_id: z.number().describe("Deal ID to update"),
      title: z.string().optional(),
      value: z.number().optional(),
      currency: z.string().optional(),
      person_id: z.number().optional(),
      org_id: z.number().optional(),
      pipeline_id: z.number().optional(),
      stage_id: z.number().optional(),
      status: z.enum(["open", "won", "lost"]).optional(),
      expected_close_date: z.string().optional().describe("Format: YYYY-MM-DD"),
    },
    async ({ deal_id, ...body }) => {
      const resp = await client.updateDeal(deal_id, body);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );
}
