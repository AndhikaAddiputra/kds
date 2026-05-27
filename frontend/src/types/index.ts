export interface Drug {
  name: string;
  mw_g_mol: number;
  vd_L_kg: number;
  cl_L_h_kg: number;
  ke_per_h: number;
  therapeutic_range_umol_L: [number, number];
  toxic_threshold_umol_L: number;
  route: string;
}

export type ModelType = "1-comp-IV" | "1-comp-Oral" | "2-comp";

export interface SimulationParams {
  drug_name: string;
  model_type: ModelType;
  dose_mg_kg: number;
  weight_kg: number;
  time_h: number;
  ka_per_h?: number;
  k12?: number;
  k21?: number;
}

export interface SimulationResult {
  t: number[];
  concentration: number[];
  cmax_umol_L: number;
  tmax_h: number;
  auc_umol_L_h: number;
  half_life_h: number;
  c0_umol_L: number;
  dose_umol: number;
}

export type TherapeuticStatus = "terapeutik" | "sub-terapeutik" | "toksik";

export interface Insight {
  type: "success" | "warning" | "danger" | "info";
  message: string;
}
