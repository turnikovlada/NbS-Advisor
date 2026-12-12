export type InterventionStats = {
  total: number;
  approved: number;
  underReview: number;
  overdue: number;
  approvedPercent: number; // 0–100, rounded
};

/** One bar of a chart. */
export type ChartDatum = {
  key: string;
  label: string;
  value: number;
};
