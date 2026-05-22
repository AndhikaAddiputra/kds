import numpy as np
from scipy.integrate import solve_ivp

from molpksim.core.pk_model import PKModel


class ODESolver:

    def __init__(self, max_step: float = 0.01):
        self.max_step = max_step

    def solve(self, model_type: str, c0_umol_L: float, ke_per_h: float,
              time_h: float = 72.0, num_points: int = 1000,
              dose_umol: float = 0.0,
              ka_per_h: float = None,
              k12: float = None, k21: float = None):
        t_span = (0.0, time_h)
        t_eval = np.linspace(0, time_h, num_points)

        ode_func = PKModel.get_ode_func(model_type)
        y0 = PKModel.get_initial_conditions(model_type, c0_umol_L,
                                             dose_umol)
        args = PKModel.get_args(model_type, ke_per_h, ka_per_h, k12, k21)

        def rhs(t, y):
            return ode_func(t, y, *args)

        sol = solve_ivp(rhs, t_span, y0, t_eval=t_eval,
                        max_step=self.max_step, method="RK45")

        if not sol.success:
            raise RuntimeError(
                f"Solver ODE gagal: {sol.message}"
            )

        concentration = sol.y[0]
        return sol.t, concentration

    @staticmethod
    def compute_cmax(t, C):
        idx = np.argmax(C)
        return C[idx], t[idx]

    @staticmethod
    def compute_auc(t, C):
        return np.trapezoid(C, t)

    @staticmethod
    def compute_half_life(ke_per_h):
        return np.log(2) / ke_per_h

    @classmethod
    def compute_all_metrics(cls, t, C, ke_per_h):
        cmax, tmax = cls.compute_cmax(t, C)
        auc = cls.compute_auc(t, C)
        half_life = cls.compute_half_life(ke_per_h)
        return {
            "cmax_umol_L": cmax,
            "tmax_h": tmax,
            "auc_umol_L_h": auc,
            "half_life_h": half_life,
        }
