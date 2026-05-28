import json
import os
from pydantic import BaseModel, Field
from typing import List, Optional


class DrugSchema(BaseModel):
    name: str
    mw_g_mol: float = Field(gt=0)
    vd_L_kg: float = Field(gt=0)
    cl_L_h_kg: float = Field(gt=0)
    ke_per_h: float = Field(gt=0)
    therapeutic_range_umol_L: List[float] = Field(min_length=2, max_length=2)
    toxic_threshold_umol_L: float = Field(gt=0)
    route: str


class DrugDB:

    def __init__(self, schema_path: str = None):
        if schema_path is None:
            schema_path = os.path.join(
                os.path.dirname(__file__), "schema.json"
            )
        self.schema_path = schema_path
        self._drugs: List[DrugSchema] = []
        self._load()

    def _load(self):
        with open(self.schema_path, "r") as f:
            raw = json.load(f)
        self._drugs = [DrugSchema(**item) for item in raw]

    @property
    def drugs(self) -> List[DrugSchema]:
        return self._drugs

    def get_all_names(self) -> List[str]:
        return [d.name for d in self._drugs]

    def get_by_name(self, name: str) -> Optional[DrugSchema]:
        for d in self._drugs:
            if d.name == name:
                return d
        return None

    def search_by_model(self, model_type: str) -> List[DrugSchema]:
        route_map = {
            "1-comp-IV": "iv",
            "1-comp-Oral": "oral",
            "2-comp": "iv",
        }
        route = route_map.get(model_type)
        if route is None:
            return []
        return [d for d in self._drugs if d.route == route]

    def search(self, query: str) -> List[DrugSchema]:
        q = query.lower()
        return [d for d in self._drugs if q in d.name.lower()]
