import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerActivityTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_activities",
    "List activities (calls, meetings, tasks, emails) with filtering",
    {
      type: z.enum(["call", "meeting", "task", "email", "deadline"]).optional(),
      start_date: z.string().optional().describe("Format: YYYY-MM-DD"),
      end_date: z.string().optional().describe("Format: YYYY-MM-DD"),
      user_id: z.number().optional(),
      done: z.enum(["0", "1"]).optional().describe("0 = not done, 1 = done"),
      start: z.number().optional().default(0),
      limit: z.number().max(500).optional().default(100),
    },
    async ({ type, start_date, end_date, user_id, done, start, limit }) => {
      const params: Record<string, any> = { start, limit };
      if (type) params.type = type;
      if (start_date) params.start_date = start_date;
      if (end_date) params.end_date = end_date;
      if (user_id) params.user_id = user_id;
      if (done !== undefined) params.done = done;
      const resp = await client.listActivities(params);
      return {
        content: [{ type: "text", text: JSON.stringify({ activities: resp.data || [], pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_get_deal_activities",
    "Get activities for a specific deal",
    {
      deal_id: z.number().describe("Deal ID"),
      start: z.number().optional().default(0),
      limit: z.number().optional().default(100),
    },
    async ({ deal_id, start, limit }) => {
      const resp = await client.getDealActivities(deal_id, { start, limit });
      return {
        content: [{ type: "text", text: JSON.stringify({ activities: resp.data || [], pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_create_activity",
    "Create a new activity (call, meeting, task, etc.)",
    {
      subject: z.string().describe("Activity subject (required)"),
      type: z.string().describe("Activity type: call, meeting, task, email, deadline"),
      due_date: z.string().optional().describe("Format: YYYY-MM-DD"),
      due_time: z.string().optional().describe("Format: HH:MM"),
      duration: z.string().optional().describe("Format: HH:MM"),
      deal_id: z.number().optional(),
      person_id: z.number().optional(),
      org_id: z.number().optional(),
      note: z.string().optional(),
    },
    async (params) => {
      const resp = await client.createActivity(params);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );
}
