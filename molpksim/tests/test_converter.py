import pytest
from molpksim.core.converter import DoseConverter
from molpksim.core.validator import ValidationError


class TestDoseConverter:

    REF_MW = 180.16
    REF_VD = 0.5

    def setup_method(self):
        self.converter = DoseConverter()

    def test_convert_paracetamol(self):
        result = self.converter.convert(
            dose_mg_kg=15.0, weight_kg=70.0,
            mw_g_mol=151.17, vd_L_kg=0.9,
        )
        assert result["total_dose_mg"] == 1050.0
        assert result["vd_L"] == 63.0
        assert result["c0_umol_L"] > 0
        assert abs(result["c0_umol_L"] - 110.4) < 1.0

    def test_convert_zero_dose(self):
        with pytest.raises(ValidationError):
            self.converter.convert(
                dose_mg_kg=0, weight_kg=70.0,
                mw_g_mol=self.REF_MW, vd_L_kg=self.REF_VD,
            )

    def test_convert_negative_weight(self):
        with pytest.raises(ValidationError):
            self.converter.convert(
                dose_mg_kg=10.0, weight_kg=-70.0,
                mw_g_mol=self.REF_MW, vd_L_kg=self.REF_VD,
            )

    def test_convert_c0_independent_of_weight(self):
        r1 = self.converter.convert(
            dose_mg_kg=10.0, weight_kg=50.0,
            mw_g_mol=self.REF_MW, vd_L_kg=self.REF_VD,
        )
        r2 = self.converter.convert(
            dose_mg_kg=10.0, weight_kg=100.0,
            mw_g_mol=self.REF_MW, vd_L_kg=self.REF_VD,
        )
        assert abs(r1["c0_umol_L"] - r2["c0_umol_L"]) < 1e-10

    def test_convert_pipeline_values(self):
        result = self.converter.convert(
            dose_mg_kg=10.0, weight_kg=70.0,
            mw_g_mol=200.0, vd_L_kg=0.5,
        )
        assert result["mol"] > 0
        assert abs(result["mmol"] - result["mol"] * 1000) < 1e-10
        assert abs(result["umol"] - result["mol"] * 1e6) < 1e-6
