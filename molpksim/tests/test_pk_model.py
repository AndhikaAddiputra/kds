import numpy as np
import pytest
from molpksim.core.pk_model import PKModel


class TestPKModel:

    def test_one_comp_iv_derivative(self):
        dydt = PKModel.one_comp_iv(0, [100.0], 0.3)
        assert abs(dydt[0] - (-30.0)) < 1e-10

    def test_one_comp_iv_decay(self):
        ke = 0.3
        C0 = 100.0
        t = 1.0
        dydt = PKModel.one_comp_iv(t, [C0], ke)
        C_expected = C0 * np.exp(-ke * t)
        assert abs(dydt[0] - (-ke * C0)) < 1e-10

    def test_one_comp_oral_derivative(self):
        ka, ke = 1.0, 0.3
        dydt = PKModel.one_comp_oral(0, [10.0, 100.0], ka, ke)
        assert abs(dydt[0] - (ka * 100.0 - ke * 10.0)) < 1e-10
        assert abs(dydt[1] - (-ka * 100.0)) < 1e-10

    def test_two_comp_derivative(self):
        ke, k12, k21 = 0.3, 0.5, 0.2
        dydt = PKModel.two_comp(0, [100.0, 0.0], ke, k12, k21)
        assert abs(dydt[0] - (-(ke + k12) * 100.0)) < 1e-10
        assert abs(dydt[1] - (k12 * 100.0)) < 1e-10

    def test_get_ode_func_valid(self):
        func = PKModel.get_ode_func("1-comp-IV")
        assert callable(func)

    def test_get_ode_func_invalid(self):
        with pytest.raises(ValueError):
            PKModel.get_ode_func("invalid-model")

    def test_get_initial_conditions_iv(self):
        y0 = PKModel.get_initial_conditions("1-comp-IV", 100.0)
        assert y0 == [100.0]

    def test_get_initial_conditions_oral(self):
        y0 = PKModel.get_initial_conditions("1-comp-Oral", 100.0,
                                              dose_umol=500.0)
        assert y0 == [0.0, 500.0]

    def test_get_initial_conditions_two_comp(self):
        y0 = PKModel.get_initial_conditions("2-comp", 100.0)
        assert y0 == [100.0, 0.0]

    def test_get_args_iv(self):
        args = PKModel.get_args("1-comp-IV", 0.3)
        assert args == (0.3,)

    def test_get_args_oral(self):
        args = PKModel.get_args("1-comp-Oral", 0.3, ka_per_h=1.5)
        assert args == (1.5, 0.3)

    def test_get_args_oral_missing_ka(self):
        with pytest.raises(ValueError):
            PKModel.get_args("1-comp-Oral", 0.3)

    def test_get_args_two_comp(self):
        args = PKModel.get_args("2-comp", 0.3, k12=0.5, k21=0.2)
        assert args == (0.3, 0.5, 0.2)

    def test_get_args_two_comp_missing(self):
        with pytest.raises(ValueError):
            PKModel.get_args("2-comp", 0.3)
