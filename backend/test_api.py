from fastapi.testclient import TestClient

from backend.main import app


def testar_contrato_predicao():
    dados = dict(
        tuition_fees_up_to_date=1, scholarship_holder=0, debtor=0,
        age_at_enrollment=20, gender=1, units_1st_sem_approved=5,
        units_1st_sem_grade=13.5,
    )
    with TestClient(app) as cliente:
        for modelo in ("decision_tree", "logistic_regression"):
            resposta = cliente.post("/predict", json=dict(dados, model_type=modelo))
            assert resposta.status_code == 200
            resultado = resposta.json()
            assert set(resultado) == {"model_used", "prediction", "label", "probability"}
            assert resultado["model_used"] == modelo
            assert 0 <= resultado["probability"] <= 1
            assert resultado["prediction"] == int(resultado["probability"] >= 0.5)
            assert resultado["label"] == ("Evasão" if resultado["prediction"] else "Tendência à Formatura")
        assert cliente.post("/predict", json=dict(dados, model_type="other")).status_code == 422
        assert cliente.post("/predict", json=dict(dados, model_type=modelo, gender=2)).status_code == 422
