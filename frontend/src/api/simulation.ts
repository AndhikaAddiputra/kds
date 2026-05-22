import type { Drug, SimulationParams, SimulationResult } from "../types";

const API_BASE = "/api";

export async function fetchDrugs(): Promise<Drug[]> {
  const res = await fetch(`${API_BASE}/drugs`);
  if (!res.ok) throw new Error("Failed to fetch drugs");
  return res.json();
}

export async function fetchDrug(name: string): Promise<Drug> {
  const res = await fetch(`${API_BASE}/drugs/${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error(`Drug '${name}' not found`);
  return res.json();
}

export async function simulate(
  params: SimulationParams
): Promise<SimulationResult> {
  const res = await fetch(`${API_BASE}/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Simulation failed");
  }
  return res.json();
}
