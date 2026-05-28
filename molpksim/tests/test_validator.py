import pytest
from molpksim.core.validator import ParameterValidator, ValidationError


class TestParameterValidator:

    def setup_method(self):
        self.validator = ParameterValidator()

    def test_validate_dose_positive(self):
        assert self.validator.validate_dose(10.0) == 10.0

    def test_validate_dose_zero(self):
        with pytest.raises(ValidationError):
            self.validator.validate_dose(0)

    def test_validate_dose_negative(self):
        with pytest.raises(ValidationError):
            self.validator.validate_dose(-5.0)

    def test_validate_dose_excessive(self):
        with pytest.raises(ValidationError):
            self.validator.validate_dose(20000)

    def test_validate_weight_positive(self):
        assert self.validator.validate_weight(70.0) == 70.0

    def test_validate_weight_zero(self):
        with pytest.raises(ValidationError):
            self.validator.validate_weight(0)

    def test_validate_weight_too_small(self):
        with pytest.raises(ValidationError):
            self.validator.validate_weight(0.5)

    def test_validate_weight_excessive(self):
        with pytest.raises(ValidationError):
            self.validator.validate_weight(600)

    def test_validate_molecular_weight_positive(self):
        assert self.validator.validate_molecular_weight(180.16) == 180.16

    def test_validate_molecular_weight_zero(self):
        with pytest.raises(ValidationError):
            self.validator.validate_molecular_weight(0)

    def test_validate_molecular_weight_excessive(self):
        with pytest.raises(ValidationError):
            self.validator.validate_molecular_weight(200000)

    def test_validate_volume_distribution_positive(self):
        assert self.validator.validate_volume_distribution(0.5) == 0.5

    def test_validate_volume_distribution_zero(self):
        with pytest.raises(ValidationError):
            self.validator.validate_volume_distribution(0)

    def test_validate_volume_distribution_excessive(self):
        with pytest.raises(ValidationError):
            self.validator.validate_volume_distribution(200)

    def test_validate_clearance_positive(self):
        assert self.validator.validate_clearance(0.35) == 0.35

    def test_validate_clearance_zero(self):
        with pytest.raises(ValidationError):
            self.validator.validate_clearance(0)

    def test_validate_elimination_rate_positive(self):
        assert self.validator.validate_elimination_rate(0.39) == 0.39

    def test_validate_elimination_rate_zero(self):
        with pytest.raises(ValidationError):
            self.validator.validate_elimination_rate(0)

    def test_validate_elimination_rate_excessive(self):
        with pytest.raises(ValidationError):
            self.validator.validate_elimination_rate(200)

    def test_validate_pk_parameters_partial(self):
        result = self.validator.validate_pk_parameters(mw_g_mol=150.0,
                                                        vd_L_kg=0.9)
        assert result["mw_g_mol"] == 150.0
        assert result["vd_L_kg"] == 0.9
        assert "ke_per_h" not in result

    def test_validate_pk_parameters_invalid(self):
        with pytest.raises(ValidationError):
            self.validator.validate_pk_parameters(mw_g_mol=-10)
