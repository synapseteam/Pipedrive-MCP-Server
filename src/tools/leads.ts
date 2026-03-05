import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerLeadTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_leads",
    "List leads with optional filtering by archived status",
    {
      archived_status: z.enum(["archived", "not_archived", "all"]).optional().default("not_archived"),
      limit: z.number().max(500).optional().default(100),
      start: z.number().optional().default(0),
      sort: z.string().optional().describe("Field to sort by (e.g. 'add_time DESC')"),
    },
    async ({ archived_status, limit, start, sort }) => {
      const params: Record<string, any> = { archived_status, limit, start };
      if (sort) params.sort = sort;
      const resp = await client.get("/leads", params);
      return {
        content: [{ type: "text", text: JSON.stringify({ leads: resp.data || [], pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_get_lead",
    "Get lead details by ID",
    {
      lead_id: z.string().describe("Lead ID (UUID)"),
    },
    async ({ lead_id }) => {
      const resp = await client.get(`/leads/${lead_id}`);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_search_leads",
    "Search leads by title",
    {
      term: z.string().describe("Search term"),
      limit: z.number().optional().default(50),
      start: z.number().optional().default(0),
    },
    async ({ term, limit, start }) => {
      const resp = await client.get("/leads/search", { term, limit, start });
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_create_lead",
    "Create a new lead",
    {
      title: z.string().describe("Lead title (required)"),
      person_id: z.number().optional(),
      organization_id: z.number().optional(),
      value: z.object({
        amount: z.number(),
        currency: z.string(),
      }).optional().describe("Expected value: { amount, currency }"),
      expected_close_date: z.string().optional().describe("Format: YYYY-MM-DD"),
      note: z.string().optional().describe("Note to attach to the lead"),
    },
    async (params) => {
      const body: Record<string, any> = { title: params.title };
      if (params.person_id) body.person_id = params.person_id;
      if (params.organization_id) body.organization_id = params.organization_id;
      if (params.value) body.value = params.value;
      if (params.expected_close_date) body.expected_close_date = params.expected_close_date;
      if (params.note) body.note = params.note;
      const resp = await client.post("/leads", body);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_update_lead",
    "Update an existing lead",
    {
      lead_id: z.string().describe("Lead ID (UUID)"),
      title: z.string().optional(),
      person_id: z.number().optional(),
      organization_id: z.number().optional(),
      is_archived: z.boolean().optional(),
      value: z.object({
        amount: z.number(),
        currency: z.string(),
      }).optional(),
      expected_close_date: z.string().optional().describe("Format: YYYY-MM-DD"),
    },
    async ({ lead_id, ...body }) => {
      const resp = await client.put(`/leads/${lead_id}`, body);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );
}
