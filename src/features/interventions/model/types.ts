export type InterventionStatus = 'proposed' | 'under_review' | 'approved';
export type InterventionPriority = 'low' | 'medium' | 'high';
export type NbsType =
  | 'green_roof'
  | 'rain_garden'
  | 'tree_planting'
  | 'bioswale'
  | 'pocket_park'
  | 'permeable_pavement';

/** A nature-based solution (NbS) measure proposed for one district. */
export type Intervention = {
  id: number;
  title: string;
  description: string;
  type: NbsType;
  status: InterventionStatus;
  priority: InterventionPriority;
  districtId: number;
  cost: number; // million KZT
  dueDate: string; // YYYY-MM-DD, decision deadline
  assigneeId: number;
  createdAt: string; // ISO date-time
  updatedAt?: string; // ISO date-time, set by the thunk on every status change (absent in seed data)
};

/** A city district with multimodal urban indicators (sensors, satellite, citizen reports). */
export type District = {
  id: number;
  name: string;
  heatIndex: number; // °C, summer average
  floodRisk: number; // 0–1, from the drainage model
  airQualityIndex: number; // AQI
  greenCoverPct: number; // % of area, satellite NDVI
  citizenReports: number; // complaints about heat, flooding or air in the last year
};

/** What the create form collects; the rest is filled in by the thunk. */
export type NewInterventionInput = Pick<
  Intervention,
  'title' | 'description' | 'type' | 'priority' | 'districtId' | 'cost' | 'dueDate'
>;

export type InterventionFilters = {
  status: InterventionStatus | 'all';
  priority: InterventionPriority | 'all';
};
