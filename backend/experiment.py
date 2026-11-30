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

RAIZ = Path(__file__).resolve().parents[1]
COLUNAS_UCI = {
    "Tuition fees up to date": "tuition_fees_up_to_date",
    "Scholarship holder": "scholarship_holder",
    "Debtor": "debtor",
    "Age at enrollment": "age_at_enrollment",
    "Gender": "gender",
    "Curricular units 1st sem (approved)": "units_1st_sem_approved",
    "Curricular units 1st sem (grade)": "units_1st_sem_grade",
}
INDICADORES = list(COLUNAS_UCI.values())
INDICADORES_NUMERICOS = ["age_at_enrollment", "units_1st_sem_approved", "units_1st_sem_grade"]
SEMENTE = 42


def separar_dados():
    dados = pd.read_csv(RAIZ / "backend/data/data.csv", sep=";", usecols=[*COLUNAS_UCI, "Target"])
    dados = dados.rename(columns=COLUNAS_UCI)
    dados = dados[dados["Target"].isin(["Dropout", "Graduate"])]
    classes = dados["Target"].map({"Dropout": 1, "Graduate": 0})
    return train_test_split(dados[INDICADORES], classes, test_size=0.2, random_state=SEMENTE, stratify=classes)


def treinar_modelos(indicadores_treino, classes_treino):
    # Os quatro indicadores binários já estão codificados em 0 e 1.
    padronizador = ColumnTransformer([("numeric", StandardScaler(), INDICADORES_NUMERICOS)], remainder="passthrough")
    modelos = {
        "decision_tree": DecisionTreeClassifier(max_depth=5, min_samples_leaf=15, random_state=SEMENTE),
        "logistic_regression": make_pipeline(padronizador, LogisticRegression(max_iter=1000)),
    }
    return {nome: modelo.fit(indicadores_treino, classes_treino) for nome, modelo in modelos.items()}


def calcular_metricas(classes_reais, classes_previstas):
    vn, fp, fn, vp = confusion_matrix(classes_reais, classes_previstas, labels=[0, 1]).ravel()
    precisao, revocacao, f1, _ = precision_recall_fscore_support(
        classes_reais, classes_previstas, average="binary", zero_division=0,
    )
    return dict(vp=int(vp), fp=int(fp), vn=int(vn), fn=int(fn), precision=precisao, recall=revocacao, f1=f1)


def executar_experimento():
    indicadores_treino, indicadores_teste, classes_treino, classes_teste = separar_dados()
    modelos = treinar_modelos(indicadores_treino, classes_treino)
    pasta = RAIZ / "experimentos"
    pasta.mkdir(exist_ok=True)
    linhas = indicadores_teste.assign(gabarito=classes_teste, linha_uci=indicadores_teste.index + 2)
    # Seleciona casos digitáveis sem arredondamento no formulário (passo da nota = 0,1).
    compativeis = linhas[
        linhas["age_at_enrollment"].between(16, 80)
        & linhas["units_1st_sem_approved"].between(0, 10)
        & ((linhas["units_1st_sem_grade"] - linhas["units_1st_sem_grade"].round(1)).abs() < 1e-9)
    ]
    casos = pd.concat([
        compativeis[compativeis["gabarito"].eq(classe)].sample(n=6, random_state=SEMENTE)
        for classe in (1, 0)
    ])
    casos.insert(0, "caso", [f"C{numero:02d}" for numero in range(1, 13)])
    casos.to_csv(pasta / "casos_interface.csv", index=False)
    relatorio = {
        "treino": {str(classe): int(quantidade) for classe, quantidade in classes_treino.value_counts().items()},
        "teste": {str(classe): int(quantidade) for classe, quantidade in classes_teste.value_counts().items()},
        "modelos": {nome: calcular_metricas(classes_teste, modelo.predict(indicadores_teste)) for nome, modelo in modelos.items()},
    }
    (pasta / "metricas_teste.json").write_text(json.dumps(relatorio, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    executar_experimento()
