import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import type { Drug, SimulationResult, TherapeuticStatus } from "../types";

interface SummaryCardProps {
  result: SimulationResult;
  drug: Drug;
  doseMgKg: number;
}

function getStatus(cmax: number, drug: Drug): TherapeuticStatus {
  if (cmax >= drug.toxic_threshold_umol_L) return "toksik";
  if (cmax < drug.therapeutic_range_umol_L[0]) return "sub-terapeutik";
  return "terapeutik";
}

const statusConfig: Record<
  TherapeuticStatus,
  { label: string; variant: "success" | "warning" | "danger" }
> = {
  terapeutik: { label: "Therapeutic", variant: "success" },
  "sub-terapeutik": { label: "Sub-therapeutic", variant: "warning" },
  toksik: { label: "Toxic", variant: "danger" },
};

export function SummaryCard({ result, drug, doseMgKg }: SummaryCardProps) {
  const status = getStatus(result.cmax_umol_L, drug);
  const cfg = statusConfig[status];

  const rows = [
    { label: "Dose", value: `${doseMgKg} mg/kg` },
    { label: "C0", value: `${result.c0_umol_L.toFixed(2)} µmol/L` },
    { label: "Cmax", value: `${result.cmax_umol_L.toFixed(2)} µmol/L` },
    { label: "Tmax", value: `${result.tmax_h.toFixed(2)} h` },
    { label: "AUC", value: `${result.auc_umol_L_h.toFixed(2)} µmol·h/L` },
    { label: "t½", value: `${result.half_life_h.toFixed(2)} h` },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">PK Summary</CardTitle>
          <Badge variant={cfg.variant}>{cfg.label}</Badge>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b last:border-0">
                  <td className="py-2 text-muted-foreground">{r.label}</td>
                  <td className="py-2 text-right font-mono font-medium">
                    {r.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="bg-gray-50 border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-gray-700 flex items-center gap-2">
            <span className="text-base">What Do These Metrics Mean?</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-gray-600 space-y-2 pt-0">
          <p>
            <strong>C0</strong> — Initial plasma concentration immediately
            after IV bolus. Derived from dose / volume of distribution.
          </p>
          <p>
            <strong>Cmax</strong> — Peak concentration reached. For IV this
            equals C0; for oral it occurs after absorption is complete.
          </p>
          <p>
            <strong>Tmax</strong> — Time at which Cmax occurs. Indicates
            how fast the drug is absorbed (oral) or distributed.
          </p>
          <p>
            <strong>AUC</strong> — Area Under the Curve. Reflects total
            drug exposure over time (proportional to bioavailability).
          </p>
          <p>
            <strong>t½ (half-life)</strong> — Time for concentration to
            drop by 50%. Determined by elimination rate: t½ = ln(2) / ke.
          </p>
          <p className="pt-1 border-t border-gray-200">
            <strong>Status</strong> —{" "}
            <span className="text-green-600">Therapeutic</span>: Cmax is
            within range.{" "}
            <span className="text-yellow-600">Sub-therapeutic</span>: Cmax
            is below MEC — may be ineffective.{" "}
            <span className="text-red-600">Toxic</span>: Cmax exceeds the
            toxic threshold — risk of adverse effects.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
