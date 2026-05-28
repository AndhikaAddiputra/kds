import numpy as np


class PKModel:

    ONE_COMP_IV = "1-comp-IV"
    ONE_COMP_ORAL = "1-comp-Oral"
    TWO_COMP = "2-comp"

    @staticmethod
    def one_comp_iv(t, y, ke):
        dCdt = -ke * y[0]
        return [dCdt]

    @staticmethod
    def one_comp_oral(t, y, ka, ke):
        C = y[0]
        A_gut = y[1]
        dCdt = ka * A_gut - ke * C
        dA_gutdt = -ka * A_gut
        return [dCdt, dA_gutdt]

    @staticmethod
    def two_comp(t, y, ke, k12, k21):
        C1 = y[0]
        C2 = y[1]
        dC1dt = -(ke + k12) * C1 + k21 * C2
        dC2dt = k12 * C1 - k21 * C2
        return [dC1dt, dC2dt]

    @classmethod
    def get_ode_func(cls, model_type: str):
        models = {
            cls.ONE_COMP_IV: cls.one_comp_iv,
            cls.ONE_COMP_ORAL: cls.one_comp_oral,
            cls.TWO_COMP: cls.two_comp,
        }
        if model_type not in models:
            raise ValueError(
                f"Model PK tidak dikenal: {model_type}. "
                f"Pilihan: {list(models.keys())}"
            )
        return models[model_type]

    @classmethod
    def get_initial_conditions(cls, model_type: str, c0_umol_L: float,
                               dose_umol: float = 0.0):
        if model_type == cls.ONE_COMP_IV:
            return [c0_umol_L]
        elif model_type == cls.ONE_COMP_ORAL:
            return [0.0, dose_umol]
        elif model_type == cls.TWO_COMP:
            return [c0_umol_L, 0.0]
        else:
            raise ValueError(f"Model PK tidak dikenal: {model_type}")

    @classmethod
    def get_args(cls, model_type: str, ke_per_h: float,
                 ka_per_h: float = None, k12: float = None,
                 k21: float = None):
        if model_type == cls.ONE_COMP_IV:
            return (ke_per_h,)
        elif model_type == cls.ONE_COMP_ORAL:
            if ka_per_h is None:
                raise ValueError("ka_per_h diperlukan untuk model oral")
            return (ka_per_h, ke_per_h)
        elif model_type == cls.TWO_COMP:
            if k12 is None or k21 is None:
                raise ValueError("k12 dan k21 diperlukan untuk model 2-comp")
            return (ke_per_h, k12, k21)
        else:
            raise ValueError(f"Model PK tidak dikenal: {model_type}")
