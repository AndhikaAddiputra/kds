import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Select } from "./ui/select";
import type { Drug, ModelType } from "../types";

interface InputPanelProps {
  drugs: Drug[];
  selectedDrug: Drug | null;
  doseMgKg: number;
  weightKg: number;
  modelType: ModelType;
  timeH: number;
  kaPerH: number;
  k12: number;
  k21: number;
  onDrugChange: (name: string) => void;
  onModelChange: (model: ModelType) => void;
  onDoseChange: (v: number) => void;
  onWeightChange: (v: number) => void;
  onTimeChange: (v: number) => void;
  onKaChange: (v: number) => void;
  onK12Change: (v: number) => void;
  onK21Change: (v: number) => void;
}

export function InputPanel({
  drugs,
  selectedDrug,
  doseMgKg,
  weightKg,
  modelType,
  timeH,
  kaPerH,
  k12,
  k21,
  onDrugChange,
  onModelChange,
  onDoseChange,
  onWeightChange,
  onTimeChange,
  onKaChange,
  onK12Change,
  onK21Change,
}: InputPanelProps) {
  const modelOptions = [
    { value: "1-comp-IV", label: "1-Comp IV" },
    { value: "1-comp-Oral", label: "1-Comp Oral" },
    { value: "2-comp", label: "2-Comp" },
  ];

  return (
    <>
      <Card className="mb-4 bg-blue-50 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-blue-800 flex items-center gap-2">
            <span className="text-base">How to Use</span> 
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-blue-700 space-y-2 pt-0">
          <p>
            <strong>1.</strong> Select a drug from the database — its PK
            parameters (MW, Vd, CL, ke) are loaded automatically.
          </p>
          <p>
            <strong>2.</strong> Choose a PK model: IV bolus, Oral
            absorption, or 2-Compartment distribution.
          </p>
          <p>
            <strong>3.</strong> Adjust dose, body weight &amp; duration
            with the sliders — the simulation runs in real time.
          </p>
          <p>
            <strong>4.</strong> Read the chart and summary card:
            <br />
            <span className="text-green-600">●</span> MEC = Minimum
            Effective Concentration
            <br />
            <span className="text-orange-500">●</span> MTC = Maximum
            Therapeutic Concentration
            <br />
            <span className="text-red-500">●</span> Toxic threshold (red
            dotted)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Parameters</CardTitle>
        </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label>Drug</Label>
          <Select
            options={drugs.map((d) => ({ value: d.name, label: d.name }))}
            value={selectedDrug?.name ?? ""}
            onChange={(e) => onDrugChange(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>PK Model</Label>
          <Select
            options={modelOptions}
            value={modelType}
            onChange={(e) => onModelChange(e.target.value as ModelType)}
          />
        </div>

        <div className="space-y-2">
          <Label>Dose: {doseMgKg.toFixed(1)} mg/kg</Label>
          <Slider
            min={0.1}
            max={100}
            step={0.1}
            value={doseMgKg}
            onValueChange={onDoseChange}
          />
        </div>

        <div className="space-y-2">
          <Label>Body Weight: {weightKg.toFixed(1)} kg</Label>
          <Slider
            min={1}
            max={200}
            step={0.5}
            value={weightKg}
            onValueChange={onWeightChange}
          />
        </div>

        <div className="space-y-2">
          <Label>Duration: {timeH}h</Label>
          <Slider
            min={1}
            max={168}
            step={1}
            value={timeH}
            onValueChange={onTimeChange}
          />
        </div>

        {modelType === "1-comp-Oral" && (
          <div className="space-y-2">
            <Label>Ka (absorption): {kaPerH.toFixed(2)} /h</Label>
            <Slider
              min={0.1}
              max={10}
              step={0.1}
              value={kaPerH}
              onValueChange={onKaChange}
            />
          </div>
        )}

        {modelType === "2-comp" && (
          <>
            <div className="space-y-2">
              <Label>k12: {k12.toFixed(3)} /h</Label>
              <Slider
                min={0.01}
                max={5}
                step={0.01}
                value={k12}
                onValueChange={onK12Change}
              />
            </div>
            <div className="space-y-2">
              <Label>k21: {k21.toFixed(3)} /h</Label>
              <Slider
                min={0.01}
                max={5}
                step={0.01}
                value={k21}
                onValueChange={onK21Change}
              />
            </div>
          </>
        )}

        {selectedDrug && (
          <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
            <p>MW: {selectedDrug.mw_g_mol} g/mol</p>
            <p>Vd: {selectedDrug.vd_L_kg} L/kg</p>
            <p>CL: {selectedDrug.cl_L_h_kg} L/h/kg</p>
            <p>ke: {selectedDrug.ke_per_h} /h</p>
            <p>
              Therapeutic range:{" "}
              {selectedDrug.therapeutic_range_umol_L[0]} –{" "}
              {selectedDrug.therapeutic_range_umol_L[1]} µmol/L
            </p>
          </div>
        )}
      </CardContent>
    </Card>
    </>
  );
}
