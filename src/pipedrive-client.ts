import axios, { AxiosInstance, AxiosError } from "axios";
import { PipedriveResponse, FieldDefinition } from "./types.js";

export class PipedriveClient {
  private client: AxiosInstance;
  private token: string;
  private fieldCache: Map<string, FieldDefinition[]> = new Map();

  constructor(token: string, domain: string) {
    this.token = token;
    this.client = axios.create({
      baseURL: `https://${domain}.pipedrive.com/api/v1`,
      timeout: 30000,
    });
  }

  private async request<T = any>(
    method: "get" | "post" | "put" | "delete",
    endpoint: string,
    params?: Record<string, any>,
    body?: Record<string, any>,
    retries = 3
  ): Promise<PipedriveResponse<T>> {
    try {
      const { data } = await this.client.request<PipedriveResponse<T>>({
        method,
        url: endpoint,
        params: { api_token: this.token, ...params },
        data: body,
      });
      if (!data.success) {
        throw new Error(data.error || "Pipedrive API error");
      }
      return data;
    } catch (err) {
      const error = err as AxiosError<PipedriveResponse>;
      if (error.response) {
        const status = error.response.status;
        if (status === 429 && retries > 0) {
          const retryAfter = parseInt(
            error.response.headers["retry-after"] || "2",
            10
          );
          await new Promise((r) => setTimeout(r, retryAfter * 1000));
          return this.request(method, endpoint, params, body, retries - 1);
        }
        const msg = error.response.data?.error || error.message;
        const info = error.response.data?.error_info || "";
        throw new Error(`Pipedrive API ${status}: ${msg}${info ? ` (${info})` : ""}`);
      }
      throw error;
    }
  }

  async get<T = any>(endpoint: string, params?: Record<string, any>) {
    return this.request<T>("get", endpoint, params);
  }

  async post<T = any>(endpoint: string, body: Record<string, any>, params?: Record<string, any>) {
    return this.request<T>("post", endpoint, params, body);
  }

  async put<T = any>(endpoint: string, body: Record<string, any>, params?: Record<string, any>) {
    return this.request<T>("put", endpoint, params, body);
  }

  // --- Field resolution ---

  async getFieldDefinitions(entity: "deal" | "person" | "organization"): Promise<FieldDefinition[]> {
    const cacheKey = entity;
    if (this.fieldCache.has(cacheKey)) {
      return this.fieldCache.get(cacheKey)!;
    }
    const endpointMap = {
      deal: "/dealFields",
      person: "/personFields",
      organization: "/organizationFields",
    };
    const resp = await this.get<FieldDefinition[]>(endpointMap[entity]);
    const fields = resp.data || [];
    this.fieldCache.set(cacheKey, fields);
    return fields;
  }

  resolveCustomFields(
    item: Record<string, any>,
    fields: FieldDefinition[]
  ): Record<string, any> {
    const resolved: Record<string, any> = {};
    const fieldMap = new Map(fields.map((f) => [f.key, f]));

    for (const [key, value] of Object.entries(item)) {
      const field = fieldMap.get(key);
      if (field && /^[a-f0-9]{40}$/.test(key)) {
        let resolvedValue = value;
        if (field.options && value !== null && value !== undefined) {
          const opt = field.options.find((o) => String(o.id) === String(value));
          if (opt) resolvedValue = opt.label;
        }
        resolved[field.name] = resolvedValue;
      } else {
        resolved[key] = value;
      }
    }
    return resolved;
  }

  // --- Deals ---

  async listDeals(params: { status?: string; start?: number; limit?: number; sort?: string; filter_id?: number }) {
    return this.get("/deals", params);
  }

  async getDeal(id: number) {
    return this.get(`/deals/${id}`);
  }

  async searchDeals(params: { term: string; status?: string; start?: number; limit?: number }) {
    return this.get("/deals/search", params);
  }

  async createDeal(body: Record<string, any>) {
    return this.post("/deals", body);
  }

  async updateDeal(id: number, body: Record<string, any>) {
    return this.put(`/deals/${id}`, body);
  }

  // --- Persons ---

  async listPersons(params: { start?: number; limit?: number; sort?: string; filter_id?: number }) {
    return this.get("/persons", params);
  }

  async getPerson(id: number) {
    return this.get(`/persons/${id}`);
  }

  async searchPersons(params: { term: string; fields?: string; start?: number; limit?: number }) {
    return this.get("/persons/search", params);
  }

  async createPerson(body: Record<string, any>) {
    return this.post("/persons", body);
  }

  // --- Organizations ---

  async listOrganizations(params: { start?: number; limit?: number; sort?: string; filter_id?: number }) {
    return this.get("/organizations", params);
  }

  async getOrganization(id: number) {
    return this.get(`/organizations/${id}`);
  }

  async searchOrganizations(params: { term: string; start?: number; limit?: number }) {
    return this.get("/organizations/search", params);
  }

  // --- Activities ---

  async listActivities(params: { type?: string; start_date?: string; end_date?: string; user_id?: number; done?: number; start?: number; limit?: number }) {
    return this.get("/activities", params);
  }

  async getDealActivities(dealId: number, params?: { start?: number; limit?: number }) {
    return this.get(`/deals/${dealId}/activities`, params);
  }

  async createActivity(body: Record<string, any>) {
    return this.post("/activities", body);
  }

  // --- Notes ---

  async listNotes(params: { deal_id?: number; person_id?: number; org_id?: number; start?: number; limit?: number; sort?: string }) {
    return this.get("/notes", params);
  }

  async createNote(body: Record<string, any>) {
    return this.post("/notes", body);
  }

  // --- Pipelines & Stages ---

  async listPipelines() {
    return this.get("/pipelines");
  }

  async listStages(params?: { pipeline_id?: number }) {
    return this.get("/stages", params);
  }

  async getPipelineDeals(pipelineId: number, params?: { status?: string; start?: number; limit?: number }) {
    return this.get(`/pipelines/${pipelineId}/deals`, params);
  }
}
