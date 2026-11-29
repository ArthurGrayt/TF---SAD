import csv
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "experimentos"
flags = {
    "tuition_fees_up_to_date": "Mensalidade em dia",
    "scholarship_holder": "É bolsista",
    "debtor": "Possui dívidas",
}
fields = {
    "age_at_enrollment": "idade",
    "units_1st_sem_approved": "aprovadas",
    "units_1st_sem_grade": "media",
}
with (OUT / "casos_interface.csv").open() as source:
    cases = list(csv.DictReader(source))
results = []
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge")
    page = browser.new_page(viewport={"width": 1200, "height": 760})
    page.clock.install()
    page.goto("http://127.0.0.1:5174")
    for index, case in enumerate(cases):
        expected = {}
        for key, label in flags.items():
            expected[key] = int(case[key])
            box = page.get_by_role("checkbox", name=label, exact=True)
            if box.is_checked() != bool(expected[key]):
                page.get_by_text(label, exact=True).click()
        expected["gender"] = int(case["gender"])
        page.get_by_role("radio", name=("Masculino" if expected["gender"] else "Feminino")).click()
        for key, field in fields.items():
            expected[key] = float(case[key])
            item = page.locator(f"#campo-{field}")
            item.fill(case[key])
            item.press("Tab")
            assert float(item.input_value()) == expected[key], (field, item.input_value(), case[key])
        page.get_by_text("Árvore de Decisão", exact=True).first.click()
        if index == 0:
            page.screenshot(path=OUT / "01-formulario.png", animations="disabled")
        for model, button in [
            ("decision_tree", "Executar Predição"),
            ("logistic_regression", "Testar na Regressão Logística"),
        ]:
            with page.expect_response(lambda r: r.url.endswith(":8000/predict") and r.request.method == "POST") as pending:
                page.get_by_role("button", name=button).click()
            response = pending.value
            assert response.ok, response.text()
            assert response.request.post_data_json == dict(expected, model_type=model), response.request.post_data_json
            result = response.json()
            assert result["model_used"] == model
            page.clock.fast_forward(11000)
            page.get_by_role("button", name="Novo Experimento").wait_for(timeout=20000)
            if index == 0:
                page.clock.run_for(900)
                n = "02-arvore" if model == "decision_tree" else "03-regressao"
                page.screenshot(path=OUT / f"{n}.png", animations="disabled")
            results.append(dict(caso=case["caso"], gabarito=int(case["gabarito"]), **result))
        page.get_by_role("button", name="Novo Experimento").click()
        print(case["caso"], "verificado", flush=True)
    browser.close()
with (OUT / "resultados_interface.csv").open("w", encoding="utf-8", newline="") as stream:
    writer = csv.DictWriter(stream, fieldnames=list(results[0]))
    writer.writeheader()
    writer.writerows(results)
