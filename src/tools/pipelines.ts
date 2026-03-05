import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerPipelineTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_pipelines",
    "List all pipelines",
    {},
    async () => {
      const resp = await client.listPipelines();
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data || [], null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_list_stages",
    "List stages, optionally filtered by pipeline",
    {
      pipeline_id: z.number().optional().describe("Filter by pipeline ID"),
    },
    async ({ pipeline_id }) => {
      const resp = await client.listStages(pipeline_id ? { pipeline_id } : undefined);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data || [], null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_get_pipeline_deals",
    "Get all deals in a specific pipeline",
    {
      pipeline_id: z.number().describe("Pipeline ID"),
      status: z.enum(["open", "won", "lost", "all_not_deleted"]).optional().default("all_not_deleted"),
      start: z.number().optional().default(0),
      limit: z.number().max(500).optional().default(100),
    },
    async ({ pipeline_id, status, start, limit }) => {
      const resp = await client.getPipelineDeals(pipeline_id, { status, start, limit });
      return {
        content: [{ type: "text", text: JSON.stringify({ deals: resp.data || [], pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );
}
