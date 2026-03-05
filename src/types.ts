export interface PipedriveResponse<T = any> {
  success: boolean;
  data: T;
  additional_data?: {
    pagination?: {
      start: number;
      limit: number;
      more_items_in_collection: boolean;
      next_start?: number;
    };
  };
  error?: string;
  error_info?: string;
}

export interface Deal {
  id: number;
  title: string;
  value: number;
  currency: string;
  status: string;
  org_name: string;
  person_name: string;
  stage_id: number;
  pipeline_id: number;
  add_time: string;
  won_time: string | null;
  lost_time: string | null;
  expected_close_date: string | null;
}

export interface Person {
  id: number;
  name: string;
  email: { value: string; primary: boolean }[];
  phone: { value: string; primary: boolean }[];
  org_id: number | null;
  org_name: string | null;
  open_deals_count: number;
  won_deals_count: number;
  add_time: string;
}

export interface Organization {
  id: number;
  name: string;
  address: string | null;
  people_count: number;
  open_deals_count: number;
  won_deals_count: number;
  add_time: string;
}

export interface Activity {
  id: number;
  subject: string;
  type: string;
  due_date: string;
  due_time: string;
  duration: string;
  done: boolean;
  deal_id: number | null;
  person_id: number | null;
  org_id: number | null;
  note: string | null;
  add_time: string;
}

export interface Note {
  id: number;
  content: string;
  deal_id: number | null;
  person_id: number | null;
  org_id: number | null;
  add_time: string;
  update_time: string;
}

export interface Pipeline {
  id: number;
  name: string;
  url_title: string;
  order_nr: number;
  active: boolean;
  add_time: string;
}

export interface Stage {
  id: number;
  name: string;
  pipeline_id: number;
  order_nr: number;
  active_flag: boolean;
  deal_probability: number;
}

export interface FieldDefinition {
  id: number;
  key: string;
  name: string;
  field_type: string;
  options?: { id: number; label: string }[];
}
