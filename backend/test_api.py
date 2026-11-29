from fastapi.testclient import TestClient

from backend.main import app


def test_prediction_contract():
    payload = dict(
        tuition_fees_up_to_date=1, scholarship_holder=0, debtor=0,
        age_at_enrollment=20, gender=1, units_1st_sem_approved=5,
        units_1st_sem_grade=13.5,
    )
    with TestClient(app) as client:
        for model in ("decision_tree", "logistic_regression"):
            response = client.post("/predict", json=dict(payload, model_type=model))
            assert response.status_code == 200
            result = response.json()
            assert set(result) == {"model_used", "prediction", "label", "probability"}
            assert result["model_used"] == model
            assert 0 <= result["probability"] <= 1
            assert result["prediction"] == int(result["probability"] >= 0.5)
            assert result["label"] == ("Evasão" if result["prediction"] else "Tendência à Formatura")
        assert client.post("/predict", json=dict(payload, model_type="other")).status_code == 422
        assert client.post("/predict", json=dict(payload, model_type=model, gender=2)).status_code == 422
