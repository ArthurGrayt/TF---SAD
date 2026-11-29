from contextlib import asynccontextmanager
from typing import Annotated, Literal

import pandas as pd
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, StrictInt

from backend.experiment import FEATURES, fit_models, split_data

ModelType = Literal["decision_tree", "logistic_regression"]
Binary = Annotated[StrictInt, Field(ge=0, le=1)]


class PredictionRequest(BaseModel):
    model_type: ModelType
    tuition_fees_up_to_date: Binary
    scholarship_holder: Binary
    debtor: Binary
    age_at_enrollment: Annotated[StrictInt, Field(gt=0)]
    gender: Binary
    units_1st_sem_approved: Annotated[StrictInt, Field(ge=0)]
    units_1st_sem_grade: Annotated[float, Field(ge=0, le=20, allow_inf_nan=False)]


class PredictionResponse(BaseModel):
    model_used: ModelType
    prediction: Literal[0, 1]
    label: str
    probability: float


@asynccontextmanager
async def lifespan(app: FastAPI):
    x_train, _, y_train, _ = split_data()
    app.state.models = fit_models(x_train, y_train)
    yield


app = FastAPI(title="Radar de Evasão", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["POST"], allow_headers=["*"])


@app.post("/predict")
def predict(payload: PredictionRequest, request: Request) -> PredictionResponse:
    row = pd.DataFrame([payload.model_dump(exclude={"model_type"})], columns=FEATURES)
    model = request.app.state.models[payload.model_type]
    probability = float(model.predict_proba(row)[0, 1])
    prediction = 1 if probability >= 0.5 else 0
    return PredictionResponse(
        model_used=payload.model_type,
        prediction=prediction,
        label="Evasão" if prediction else "Tendência à Formatura",
        probability=probability,
    )
