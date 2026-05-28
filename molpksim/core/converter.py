from molpksim.core.validator import ParameterValidator


class DoseConverter:

    def __init__(self):
        self.validator = ParameterValidator()

    def convert(self, dose_mg_kg: float, weight_kg: float,
                mw_g_mol: float, vd_L_kg: float) -> dict:
        self.validator.validate_dose(dose_mg_kg)
        self.validator.validate_weight(weight_kg)
        self.validator.validate_molecular_weight(mw_g_mol)
        self.validator.validate_volume_distribution(vd_L_kg)

        total_dose_mg = dose_mg_kg * weight_kg
        total_dose_g = total_dose_mg / 1000.0
        mol = total_dose_g / mw_g_mol
        mmol = mol * 1000.0
        umol = mol * 1_000_000.0

        vd_L = vd_L_kg * weight_kg
        c0_umol_L = umol / vd_L

        return {
            "total_dose_mg": total_dose_mg,
            "total_dose_g": total_dose_g,
            "mol": mol,
            "mmol": mmol,
            "umol": umol,
            "vd_L": vd_L,
            "c0_umol_L": c0_umol_L,
        }
