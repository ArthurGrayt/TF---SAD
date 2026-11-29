import json
from pathlib import Path

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

ROOT = Path(__file__).resolve().parents[1]
COLUMNS = {
    "Tuition fees up to date": "tuition_fees_up_to_date",
    "Scholarship holder": "scholarship_holder",
    "Debtor": "debtor",
    "Age at enrollment": "age_at_enrollment",
    "Gender": "gender",
    "Curricular units 1st sem (approved)": "units_1st_sem_approved",
    "Curricular units 1st sem (grade)": "units_1st_sem_grade",
}
FEATURES = list(COLUMNS.values())
NUMERIC = ["age_at_enrollment", "units_1st_sem_approved", "units_1st_sem_grade"]
SEED = 42


def split_data():
    data = pd.read_csv(ROOT / "backend/data/data.csv", sep=";", usecols=[*COLUMNS, "Target"])
    data = data.rename(columns=COLUMNS)
    data = data[data["Target"].isin(["Dropout", "Graduate"])]
    target = data["Target"].map({"Dropout": 1, "Graduate": 0})
    return train_test_split(data[FEATURES], target, test_size=0.2, random_state=SEED, stratify=target)


def fit_models(x_train, y_train):
    # Os quatro indicadores binários já estão codificados em 0 e 1.
    scale = ColumnTransformer([("numeric", StandardScaler(), NUMERIC)], remainder="passthrough")
    models = {
        "decision_tree": DecisionTreeClassifier(max_depth=5, min_samples_leaf=15, random_state=SEED),
        "logistic_regression": make_pipeline(scale, LogisticRegression(max_iter=1000)),
    }
    return {name: model.fit(x_train, y_train) for name, model in models.items()}


def measure(expected, predicted):
    tn, fp, fn, tp = confusion_matrix(expected, predicted, labels=[0, 1]).ravel()
    precision, recall, f1, _ = precision_recall_fscore_support(
        expected, predicted, average="binary", zero_division=0,
    )
    return dict(vp=int(tp), fp=int(fp), vn=int(tn), fn=int(fn), precision=precision, recall=recall, f1=f1)


def main():
    x_train, x_test, y_train, y_test = split_data()
    models = fit_models(x_train, y_train)
    directory = ROOT / "experimentos"
    directory.mkdir(exist_ok=True)
    rows = x_test.assign(gabarito=y_test, linha_uci=x_test.index + 2)
    # Seleciona casos digitáveis sem arredondamento no formulário (passo da nota = 0,1).
    eligible = rows[
        rows["age_at_enrollment"].between(16, 80)
        & rows["units_1st_sem_approved"].between(0, 10)
        & ((rows["units_1st_sem_grade"] - rows["units_1st_sem_grade"].round(1)).abs() < 1e-9)
    ]
    examples = pd.concat([
        eligible[eligible["gabarito"].eq(label)].sample(n=6, random_state=SEED)
        for label in (1, 0)
    ])
    examples.insert(0, "caso", [f"C{i:02d}" for i in range(1, 13)])
    examples.to_csv(directory / "casos_interface.csv", index=False)
    report = {
        "treino": {str(k): int(v) for k, v in y_train.value_counts().items()},
        "teste": {str(k): int(v) for k, v in y_test.value_counts().items()},
        "modelos": {name: measure(y_test, model.predict(x_test)) for name, model in models.items()},
    }
    (directory / "metricas_teste.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
