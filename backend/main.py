from contextlib import asynccontextmanager
from typing import Annotated, Literal

import pandas as pd
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, StrictInt

from backend.experiment import INDICADORES, separar_dados, treinar_modelos

TipoModelo = Literal["decision_tree", "logistic_regression"]
Binario = Annotated[StrictInt, Field(ge=0, le=1)]
LIMIAR_EVASAO = 0.5


class EntradaPredicao(BaseModel):
    tipo_modelo: TipoModelo = Field(alias="model_type")
    mensalidade_em_dia: Binario = Field(alias="tuition_fees_up_to_date")
    bolsista: Binario = Field(alias="scholarship_holder")
    possui_dividas: Binario = Field(alias="debtor")
    idade_matricula: Annotated[StrictInt, Field(gt=0)] = Field(alias="age_at_enrollment")
    genero: Binario = Field(alias="gender")
    disciplinas_aprovadas: Annotated[StrictInt, Field(ge=0)] = Field(alias="units_1st_sem_approved")
    nota_media: Annotated[float, Field(ge=0, le=20, allow_inf_nan=False)] = Field(alias="units_1st_sem_grade")


class SaidaPredicao(BaseModel):
    modelo_usado: TipoModelo = Field(serialization_alias="model_used")
    classe_prevista: Literal[0, 1] = Field(serialization_alias="prediction")
    rotulo: str = Field(serialization_alias="label")
    probabilidade: float = Field(serialization_alias="probability")


@asynccontextmanager
async def iniciar_modelos(aplicacao: FastAPI):
    indicadores_treino, _, classes_treino, _ = separar_dados()
    aplicacao.state.modelos = treinar_modelos(indicadores_treino, classes_treino)
    yield


app = FastAPI(title="Radar de Evasão", lifespan=iniciar_modelos)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["POST"], allow_headers=["*"])


@app.post("/predict")
def prever(entrada: EntradaPredicao, requisicao: Request) -> SaidaPredicao:
    indicadores = entrada.model_dump(exclude={"tipo_modelo"}, by_alias=True)
    linha = pd.DataFrame([indicadores], columns=INDICADORES)
    modelo = requisicao.app.state.modelos[entrada.tipo_modelo]
    probabilidade = float(modelo.predict_proba(linha)[0, 1])
    classe_prevista = 1 if probabilidade >= LIMIAR_EVASAO else 0
    return SaidaPredicao(
        modelo_usado=entrada.tipo_modelo,
        classe_prevista=classe_prevista,
        rotulo="Evasão" if classe_prevista else "Tendência à Formatura",
        probabilidade=probabilidade,
    )
