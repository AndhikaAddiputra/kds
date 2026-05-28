class ValidationError(ValueError):
    pass


class ParameterValidator:

    @staticmethod
    def validate_dose(dose_mg_kg: float) -> float:
        if dose_mg_kg <= 0:
            raise ValidationError(f"Dosis harus positif, got {dose_mg_kg}")
        if dose_mg_kg > 10000:
            raise ValidationError(
                f"Dosis {dose_mg_kg} mg/kg tidak masuk akal secara biologis"
            )
        return dose_mg_kg

    @staticmethod
    def validate_weight(weight_kg: float) -> float:
        if weight_kg <= 0:
            raise ValidationError(f"Berat badan harus positif, got {weight_kg}")
        if weight_kg < 1:
            raise ValidationError(
                f"Berat badan {weight_kg} kg terlalu kecil"
            )
        if weight_kg > 500:
            raise ValidationError(
                f"Berat badan {weight_kg} kg tidak masuk akal secara biologis"
            )
        return weight_kg

    @staticmethod
    def validate_molecular_weight(mw_g_mol: float) -> float:
        if mw_g_mol <= 0:
            raise ValidationError(
                f"Berat molekul harus positif, got {mw_g_mol}"
            )
        if mw_g_mol > 100000:
            raise ValidationError(
                f"Berat molekul {mw_g_mol} g/mol tidak masuk akal"
            )
        return mw_g_mol

    @staticmethod
    def validate_volume_distribution(vd_L_kg: float) -> float:
        if vd_L_kg <= 0:
            raise ValidationError(
                f"Volume distribusi harus positif, got {vd_L_kg}"
            )
        if vd_L_kg > 100:
            raise ValidationError(
                f"Volume distribusi {vd_L_kg} L/kg tidak masuk akal"
            )
        return vd_L_kg

    @staticmethod
    def validate_clearance(cl_L_h_kg: float) -> float:
        if cl_L_h_kg <= 0:
            raise ValidationError(
                f"Klirens harus positif, got {cl_L_h_kg}"
            )
        return cl_L_h_kg

    @staticmethod
    def validate_elimination_rate(ke_per_h: float) -> float:
        if ke_per_h <= 0:
            raise ValidationError(
                f"Laju eliminasi harus positif, got {ke_per_h}"
            )
        if ke_per_h > 100:
            raise ValidationError(
                f"Laju eliminasi {ke_per_h} /h tidak masuk akal"
            )
        return ke_per_h

    @classmethod
    def validate_pk_parameters(cls, mw_g_mol=None, vd_L_kg=None,
                                cl_L_h_kg=None, ke_per_h=None):
        validated = {}
        if mw_g_mol is not None:
            validated["mw_g_mol"] = cls.validate_molecular_weight(mw_g_mol)
        if vd_L_kg is not None:
            validated["vd_L_kg"] = cls.validate_volume_distribution(vd_L_kg)
        if cl_L_h_kg is not None:
            validated["cl_L_h_kg"] = cls.validate_clearance(cl_L_h_kg)
        if ke_per_h is not None:
            validated["ke_per_h"] = cls.validate_elimination_rate(ke_per_h)
        return validated
