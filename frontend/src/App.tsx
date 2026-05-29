import { useState, useEffect, useCallback } from "react";
import { fetchDrugs, simulate } from "./api/simulation";
import { InputPanel } from "./components/InputPanel";
import { ChartPanel } from "./components/ChartPanel";
import { SummaryCard } from "./components/SummaryCard";
import { LandingPage } from "./components/LandingPage";
import type { Drug, ModelType, SimulationResult } from "./types";

const DEFAULT_DRUG_NAME = "Paracetamol";

function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [selectedDrug, setSelectedDrug] = useState<Drug | null>(null);
  const [modelType, setModelType] = useState<ModelType>("1-comp-IV");
  const [doseMgKg, setDoseMgKg] = useState(10);
  const [weightKg, setWeightKg] = useState(70);
  const [timeH, setTimeH] = useState(72);
  const [kaPerH, setKaPerH] = useState(1.0);
  const [k12, setK12] = useState(0.5);
  const [k21, setK21] = useState(0.2);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDrugs()
      .then((list) => {
        setDrugs(list);
        const found = list.find((d) => d.name === DEFAULT_DRUG_NAME) || list[0];
        setSelectedDrug(found);
        return found;
      })
      .catch((e) => setError(e.message));
  }, []);

  const handleDrugChange = useCallback(
    (name: string) => {
      const found = drugs.find((d) => d.name === name) || null;
      setSelectedDrug(found);
      if (found) {
        setModelType(
          found.route === "oral" ? "1-comp-Oral" : "1-comp-IV"
        );
      }
    },
    [drugs]
  );

  const runSimulation = useCallback(async () => {
    if (!selectedDrug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await simulate({
        drug_name: selectedDrug.name,
        model_type: modelType,
        dose_mg_kg: doseMgKg,
        weight_kg: weightKg,
        time_h: timeH,
        ka_per_h: modelType === "1-comp-Oral" ? kaPerH : undefined,
        k12: modelType === "2-comp" ? k12 : undefined,
        k21: modelType === "2-comp" ? k21 : undefined,
      });
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Simulation failed");
    } finally {
      setLoading(false);
    }
  }, [selectedDrug, modelType, doseMgKg, weightKg, timeH, kaPerH, k12, k21]);

  useEffect(() => {
    runSimulation();
  }, [runSimulation]);

  if (showLanding) {
    return <LandingPage onStart={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setShowLanding(true)}>
            <span className="text-2xl">🧪</span>
            <h1 className="text-xl font-bold">MolPK-Sim</h1>
            <span className="text-sm text-muted-foreground hidden sm:inline border-l pl-3 ml-1">
              Molar-Aware Pharmacokinetic Concentration Simulator
            </span>
          </div>
          <button 
            onClick={() => setShowLanding(true)}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Back to Landing
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4 animate-in fade-in duration-500">
        <aside>
          <InputPanel
            drugs={drugs}
            selectedDrug={selectedDrug}
            doseMgKg={doseMgKg}
            weightKg={weightKg}
            modelType={modelType}
            timeH={timeH}
            kaPerH={kaPerH}
            k12={k12}
            k21={k21}
            onDrugChange={handleDrugChange}
            onModelChange={setModelType}
            onDoseChange={setDoseMgKg}
            onWeightChange={setWeightKg}
            onTimeChange={setTimeH}
            onKaChange={setKaPerH}
            onK12Change={setK12}
            onK21Change={setK21}
          />
        </aside>

        <section className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          <div className="bg-white rounded-lg border p-2 shadow-sm">
            {result && selectedDrug ? (
              <ChartPanel result={result} drug={selectedDrug} loading={loading} />
            ) : loading ? (
              <div className="flex items-center justify-center h-[500px] text-muted-foreground">
                <div className="flex flex-col items-center gap-2">
                    <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                    <span>Calculating Simulation...</span>
                </div>
              </div>
            ) : null}
          </div>

          {result && selectedDrug && (
            <div className="animate-in slide-in-from-bottom duration-500">
                <SummaryCard
                result={result}
                drug={selectedDrug}
                doseMgKg={doseMgKg}
                />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
