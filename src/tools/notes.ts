import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerNoteTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_notes",
    "List notes with optional filtering by deal, person, or organization",
    {
      deal_id: z.number().optional(),
      person_id: z.number().optional(),
      org_id: z.number().optional(),
      start: z.number().optional().default(0),
      limit: z.number().optional().default(100),
      sort: z.string().optional(),
    },
    async ({ deal_id, person_id, org_id, start, limit, sort }) => {
      const params: Record<string, any> = { start, limit };
      if (deal_id) params.deal_id = deal_id;
      if (person_id) params.person_id = person_id;
      if (org_id) params.org_id = org_id;
      if (sort) params.sort = sort;
      const resp = await client.listNotes(params);
      return {
        content: [{ type: "text", text: JSON.stringify({ notes: resp.data || [], pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_create_note",
    "Create a new note (supports HTML content)",
    {
      content: z.string().describe("Note content (HTML supported)"),
      deal_id: z.number().optional(),
      person_id: z.number().optional(),
      org_id: z.number().optional(),
    },
    async (params) => {
      const resp = await client.createNote(params);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );
}
