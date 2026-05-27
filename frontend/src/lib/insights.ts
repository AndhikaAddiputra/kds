import type { Drug, Insight, SimulationResult } from "../types";

function findTimeRange(
  t: number[],
  conc: number[],
  lower: number,
  upper?: number,
): { start_h: number; end_h: number; duration_h: number } | null {
  let firstIdx = -1;
  let lastIdx = -1;

  for (let i = 0; i < conc.length; i++) {
    const inRange =
      upper !== undefined
        ? conc[i] >= lower && conc[i] <= upper
        : conc[i] >= lower;

    if (inRange) {
      if (firstIdx === -1) firstIdx = i;
      lastIdx = i;
    }
  }

  if (firstIdx === -1) return null;

  return {
    start_h: t[firstIdx],
    end_h: t[lastIdx],
    duration_h: t[lastIdx] - t[firstIdx],
  };
}

export function generateInsights(
  result: SimulationResult,
  drug: Drug,
): Insight[] {
  const insights: Insight[] = [];
  const { t, concentration, cmax_umol_L, auc_umol_L_h, half_life_h } = result;
  const [mec, mtc] = drug.therapeutic_range_umol_L;
  const toxic = drug.toxic_threshold_umol_L;
  const totalTime = t[t.length - 1];
  const lastConc = concentration[concentration.length - 1];

  if (cmax_umol_L >= toxic) {
    const excessPct = (
      ((cmax_umol_L - toxic) / toxic) *
      100
    ).toFixed(1);
    insights.push({
      type: "danger",
      message: `Konsentrasi puncak (${cmax_umol_L.toFixed(2)} µmol/L) melampaui ambang toksik (${toxic} µmol/L) sebesar ${excessPct}%. Risiko toksisitas -- pertimbangkan penurunan dosis.`,
    });
  } else if (cmax_umol_L < mec) {
    insights.push({
      type: "warning",
      message: `Konsentrasi puncak (${cmax_umol_L.toFixed(2)} µmol/L) berada di bawah konsentrasi efektif minimum (${mec} µmol/L). Dosis mungkin sub-terapeutik -- pertimbangkan peningkatan dosis.`,
    });
  } else {
    insights.push({
      type: "success",
      message: `Konsentrasi puncak (${cmax_umol_L.toFixed(2)} µmol/L) berada dalam jendela terapeutik (${mec}--${mtc} µmol/L) -- dosis mencapai efek terapeutik yang diinginkan.`,
    });
  }

  const windowRange = findTimeRange(t, concentration, mec, mtc);
  if (windowRange) {
    const windowPct = ((windowRange.duration_h / totalTime) * 100).toFixed(0);
    const windowQuality = parseInt(windowPct) >= 50 ? "success" : "warning";
    insights.push({
      type: windowQuality,
      message: `Konsentrasi berada dalam jendela terapeutik selama ${windowRange.duration_h.toFixed(1)} jam (${windowPct}% dari total waktu simulasi).`,
    });
  }

  const toxicRange = findTimeRange(t, concentration, toxic);
  if (toxicRange) {
    insights.push({
      type: "danger",
      message: `Konsentrasi berada di atas ambang toksik (>=${toxic} µmol/L) selama ${toxicRange.duration_h.toFixed(1)} jam.`,
    });
  }

  const mecRange = findTimeRange(t, concentration, mec);
  if (mecRange) {
    insights.push({
      type: "info",
      message: `Konsentrasi berada di atas MEC (>=${mec} µmol/L) selama ${mecRange.duration_h.toFixed(1)} jam, dari jam ke-${mecRange.start_h.toFixed(1)} hingga jam ke-${mecRange.end_h.toFixed(1)}.`,
    });
  }

  if (lastConc >= mec) {
    insights.push({
      type: "success",
      message: `Konsentrasi akhir (${lastConc.toFixed(2)} µmol/L) masih berada di atas MEC (${mec} µmol/L) -- interval dosis saat ini memadai.`,
    });
  } else if (mecRange) {
    insights.push({
      type: "info",
      message: `Konsentrasi turun di bawah MEC (${mec} µmol/L) pada jam ke-${mecRange.end_h.toFixed(1)}. Interval pemberian <= ${mecRange.end_h.toFixed(0)} jam direkomendasikan.`,
    });
  }

  if (cmax_umol_L >= mec && cmax_umol_L < toxic) {
    insights.push({
      type: "info",
      message: `Total paparan obat (AUC = ${auc_umol_L_h.toFixed(1)} µmol*h/L) mencerminkan jumlah obat yang mencapai sirkulasi sistemik selama periode simulasi.`,
    });
  }

  const clearanceTime = (half_life_h * 5).toFixed(1);
  insights.push({
    type: "info",
    message: `Waktu paruh (t1/2 = ${half_life_h.toFixed(1)} jam) -- obat akan tersapu lebih dari 99% dalam ~${clearanceTime} jam (5 x t1/2).`,
  });

  return insights;
}
