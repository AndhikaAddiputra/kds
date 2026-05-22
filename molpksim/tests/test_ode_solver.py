import numpy as np
import pytest
from molpksim.core.ode_solver import ODESolver
from molpksim.core.converter import DoseConverter


class TestODESolver:

    def setup_method(self):
        self.solver = ODESolver()

    def test_solve_iv_one_comp(self):
        t, C = self.solver.solve("1-comp-IV", 100.0, 0.3, time_h=24.0)
        assert len(t) == len(C)
        assert C[0] == pytest.approx(100.0, rel=0.01)
        assert C[-1] < C[0]

    def test_solve_iv_monotonic_decay(self):
        t, C = self.solver.solve("1-comp-IV", 100.0, 0.3, time_h=24.0)
        assert all(C[i] >= C[i + 1] for i in range(len(C) - 1))

    def test_solve_oral_absorption(self):
        t, C = self.solver.solve(
            "1-comp-Oral", 0.0, 0.3, time_h=24.0,
            dose_umol=10000.0, ka_per_h=1.5,
        )
        assert C[0] == pytest.approx(0.0, abs=1e-6)
        assert np.max(C) > 0

    def test_solve_two_comp(self):
        t, C = self.solver.solve(
            "2-comp", 100.0, 0.3, time_h=24.0,
            k12=0.5, k21=0.2,
        )
        assert C[0] == pytest.approx(100.0, rel=0.01)
        assert C[-1] < C[0]

    def test_compute_cmax(self):
        t = np.array([0, 1, 2, 3, 4])
        C = np.array([100, 80, 60, 40, 20])
        cmax, tmax = self.solver.compute_cmax(t, C)
        assert cmax == 100.0
        assert tmax == 0.0

    def test_compute_auc(self):
        t = np.array([0, 1, 2])
        C = np.array([100, 50, 0])
        auc = self.solver.compute_auc(t, C)
        assert auc > 0

    def test_compute_half_life(self):
        hl = self.solver.compute_half_life(0.3)
        assert abs(hl - (np.log(2) / 0.3)) < 1e-10

    def test_compute_all_metrics(self):
        t = np.array([0, 1, 2, 3, 4, 5, 6])
        C = np.array([100, 80, 64, 51.2, 40.96, 32.77, 26.21])
        metrics = self.solver.compute_all_metrics(t, C, 0.3)
        assert "cmax_umol_L" in metrics
        assert "tmax_h" in metrics
        assert "auc_umol_L_h" in metrics
        assert "half_life_h" in metrics
        assert metrics["cmax_umol_L"] == 100.0

    def test_end_to_end_iv(self):
        converter = DoseConverter()
        conversion = converter.convert(
            dose_mg_kg=10.0, weight_kg=70.0,
            mw_g_mol=180.16, vd_L_kg=0.5,
        )
        t, C = self.solver.solve(
            "1-comp-IV", conversion["c0_umol_L"], 0.3, time_h=24.0,
        )
        metrics = self.solver.compute_all_metrics(t, C, 0.3)
        assert metrics["cmax_umol_L"] == pytest.approx(
            conversion["c0_umol_L"], rel=0.01
        )
        assert metrics["tmax_h"] == 0.0
