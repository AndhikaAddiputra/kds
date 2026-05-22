from typing import Optional
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException

from molpksim.data.drug_db import DrugDB
from molpksim.core.converter import DoseConverter
from molpksim.core.ode_solver import ODESolver

router = APIRouter()
drug_db = DrugDB()
converter = DoseConverter()
solver = ODESolver()


class SimulateRequest(BaseModel):
    drug_name: str
    model_type: str = Field(pattern=r"^(1-comp-IV|1-comp-Oral|2-comp)$")
    dose_mg_kg: float = Field(gt=0, le=10000)
    weight_kg: float = Field(gt=0, le=500)
    time_h: float = Field(default=72.0, gt=0, le=168)
    ka_per_h: Optional[float] = Field(default=None, gt=0)
    k12: Optional[float] = Field(default=None, gt=0)
    k21: Optional[float] = Field(default=None, gt=0)


class SimulationResult(BaseModel):
    t: list[float]
    concentration: list[float]
    cmax_umol_L: float
    tmax_h: float
    auc_umol_L_h: float
    half_life_h: float
    c0_umol_L: float
    dose_umol: float


@router.get("/drugs")
def list_drugs():
    return drug_db.drugs


@router.get("/drugs/{name}")
def get_drug(name: str):
    drug = drug_db.get_by_name(name)
    if not drug:
        raise HTTPException(status_code=404, detail=f"Drug '{name}' not found")
    return drug


@router.post("/simulate", response_model=SimulationResult)
def simulate(req: SimulateRequest):
    drug = drug_db.get_by_name(req.drug_name)
    if not drug:
        raise HTTPException(status_code=404,
                            detail=f"Drug '{req.drug_name}' not found")

    try:
        conversion = converter.convert(
            dose_mg_kg=req.dose_mg_kg,
            weight_kg=req.weight_kg,
            mw_g_mol=drug.mw_g_mol,
            vd_L_kg=drug.vd_L_kg,
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    try:
        t, C = solver.solve(
            model_type=req.model_type,
            c0_umol_L=conversion["c0_umol_L"],
            ke_per_h=drug.ke_per_h,
            time_h=req.time_h,
            dose_umol=conversion["umol"],
            ka_per_h=req.ka_per_h,
            k12=req.k12,
            k21=req.k21,
        )
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))

    metrics = solver.compute_all_metrics(t, C, drug.ke_per_h)

    return SimulationResult(
        t=t.tolist(),
        concentration=C.tolist(),
        cmax_umol_L=metrics["cmax_umol_L"],
        tmax_h=metrics["tmax_h"],
        auc_umol_L_h=metrics["auc_umol_L_h"],
        half_life_h=metrics["half_life_h"],
        c0_umol_L=conversion["c0_umol_L"],
        dose_umol=conversion["umol"],
    )
