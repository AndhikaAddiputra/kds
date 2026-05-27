import Plot from "react-plotly.js";
import type { Drug, SimulationResult } from "../types";

interface ChartPanelProps {
  result: SimulationResult;
  drug: Drug;
  loading: boolean;
}

export function ChartPanel({ result, drug, loading }: ChartPanelProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[500px] text-muted-foreground">
        Simulating...
      </div>
    );
  }

  const { t, concentration, cmax_umol_L, tmax_h } = result;
  const [mec, mtcTherapeutic] = drug.therapeutic_range_umol_L;

  const shapes: Record<string, unknown>[] = [];
  const annotations: Record<string, unknown>[] = [];
  const maxConc = Math.max(...concentration);
  const yTop = Math.max(maxConc, drug.toxic_threshold_umol_L, mtcTherapeutic) * 1.15;

  shapes.push(
    {
      type: "rect",
      x0: t[0],
      x1: t[t.length - 1],
      y0: 0,
      y1: mec,
      fillcolor: "rgba(250, 200, 50, 0.08)",
      line: { width: 0 },
      layer: "below",
    },
    {
      type: "rect",
      x0: t[0],
      x1: t[t.length - 1],
      y0: mec,
      y1: Math.min(mtcTherapeutic, drug.toxic_threshold_umol_L),
      fillcolor: "rgba(0, 180, 80, 0.10)",
      line: { width: 0 },
      layer: "below",
    },
    {
      type: "rect",
      x0: t[0],
      x1: t[t.length - 1],
      y0: drug.toxic_threshold_umol_L,
      y1: yTop,
      fillcolor: "rgba(220, 50, 50, 0.10)",
      line: { width: 0 },
      layer: "below",
    },
  );

  shapes.push({
    type: "line",
    x0: t[0],
    x1: t[t.length - 1],
    y0: mec,
    y1: mec,
    line: { color: "green", width: 2, dash: "dash" },
  });
  annotations.push({
    x: t[t.length - 1],
    y: mec,
    text: `MEC = ${mec} µmol/L`,
    showarrow: false,
    xanchor: "right",
    yanchor: "bottom",
    font: { color: "green", size: 11 },
  });

  shapes.push({
    type: "line",
    x0: t[0],
    x1: t[t.length - 1],
    y0: mtcTherapeutic,
    y1: mtcTherapeutic,
    line: { color: "orange", width: 2, dash: "dash" },
  });
  annotations.push({
    x: t[t.length - 1],
    y: mtcTherapeutic,
    text: `MTC (Therapeutic) = ${mtcTherapeutic} µmol/L`,
    showarrow: false,
    xanchor: "right",
    yanchor: "bottom",
    font: { color: "orange", size: 11 },
  });

  shapes.push({
    type: "line",
    x0: t[0],
    x1: t[t.length - 1],
    y0: drug.toxic_threshold_umol_L,
    y1: drug.toxic_threshold_umol_L,
    line: { color: "red", width: 2, dash: "dot" },
  });
  annotations.push({
    x: t[t.length - 1],
    y: drug.toxic_threshold_umol_L,
    text: `Toxic ≥ ${drug.toxic_threshold_umol_L} µmol/L`,
    showarrow: false,
    xanchor: "right",
    yanchor: "top",
    font: { color: "red", size: 11 },
  });

  return (
    <Plot
      data={[
        {
          x: t,
          y: concentration,
          type: "scatter",
          mode: "lines",
          name: `${drug.name} (µmol/L)`,
          line: { color: "#1f77b4", width: 2.5 },
        },
        {
          x: [tmax_h],
          y: [cmax_umol_L],
          type: "scatter",
          mode: "markers",
          name: `Cmax = ${cmax_umol_L.toFixed(2)} µmol/L`,
          marker: { color: "red", size: 12, symbol: "star" },
        },
      ]}
      layout={{
        title: { text: `PK Simulation: ${drug.name}` },
        xaxis: { title: { text: "Time (h)" }, gridcolor: "lightgray" },
        yaxis: { title: { text: "Concentration (µmol/L)" }, gridcolor: "lightgray", range: [0, yTop] },
        shapes,
        annotations,
        legend: { x: 0.02, y: 0.98, bgcolor: "rgba(255,255,255,0.8)" },
        hovermode: "x unified",
        template: "plotly_white" as unknown as Record<string, unknown>,
        height: 500,
        margin: { t: 50, r: 30, b: 50, l: 60 },
      }}
      config={{ responsive: true, displayModeBar: true }}
      useResizeHandler
      style={{ width: "100%" }}
    />
  );
}
