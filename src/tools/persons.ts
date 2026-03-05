import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PipedriveClient } from "../pipedrive-client.js";

export function registerPersonTools(server: McpServer, client: PipedriveClient) {
  server.tool(
    "pipedrive_list_persons",
    "List contacts with optional pagination",
    {
      start: z.number().optional().default(0),
      limit: z.number().max(500).optional().default(100),
      sort: z.string().optional(),
      filter_id: z.number().optional(),
    },
    async ({ start, limit, sort, filter_id }) => {
      const resp = await client.listPersons({ start, limit, sort, filter_id });
      const fields = await client.getFieldDefinitions("person");
      const persons = (resp.data || []).map((p: any) => client.resolveCustomFields(p, fields));
      return {
        content: [{ type: "text", text: JSON.stringify({ persons, pagination: resp.additional_data?.pagination }, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_get_person",
    "Get contact details by ID",
    {
      person_id: z.number().describe("Person ID"),
    },
    async ({ person_id }) => {
      const resp = await client.getPerson(person_id);
      const fields = await client.getFieldDefinitions("person");
      const person = client.resolveCustomFields(resp.data, fields);
      return {
        content: [{ type: "text", text: JSON.stringify(person, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_search_persons",
    "Search contacts by name, email, or phone",
    {
      term: z.string().describe("Search term"),
      fields: z.enum(["name", "email", "phone"]).optional(),
      start: z.number().optional().default(0),
      limit: z.number().optional().default(50),
    },
    async ({ term, fields, start, limit }) => {
      const resp = await client.searchPersons({ term, fields, start, limit });
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );

  server.tool(
    "pipedrive_create_person",
    "Create a new contact",
    {
      name: z.string().describe("Contact name (required)"),
      email: z.string().optional().describe("Email address"),
      phone: z.string().optional().describe("Phone number"),
      org_id: z.number().optional().describe("Organization ID"),
    },
    async ({ name, email, phone, org_id }) => {
      const body: Record<string, any> = { name };
      if (email) body.email = [{ value: email, primary: true, label: "work" }];
      if (phone) body.phone = [{ value: phone, primary: true, label: "work" }];
      if (org_id) body.org_id = org_id;
      const resp = await client.createPerson(body);
      return {
        content: [{ type: "text", text: JSON.stringify(resp.data, null, 2) }],
      };
    }
  );
}
