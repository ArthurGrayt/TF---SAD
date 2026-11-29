# Radar de Evasão

Projeto final de Sistemas de Apoio à Decisão (2026). O sistema compara **Árvore de Decisão** e **Regressão Logística** para estimar o risco de evasão ao fim do primeiro semestre do ensino superior.

## Rodar no Windows

Você precisa de **Python 3.12**, **Node.js** e **pnpm**. Abra o PowerShell na pasta do projeto.

**Terminal 1 — API**

```powershell
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --port 8000
```

**Terminal 2 — interface**

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Mantenha os dois terminais abertos e acesse [a interface](http://localhost:5173/). A [documentação interativa da API](http://localhost:8000/docs) permite testar `POST /predict`. Se estiver usando um arquivo `.env` local, confira se `VITE_USE_MOCK=false`.

## Testar com um caso real

Selecione **Árvore de Decisão** e preencha o caso C01: mensalidade em dia, sem bolsa, sem dívidas, gênero feminino, idade de 18 anos, zero disciplinas aprovadas e nota média zero.

Clique em **Executar Predição**. A Árvore estima **79,3%** de probabilidade de evasão. Em seguida, clique em **Testar na Regressão Logística** para reaproveitar os mesmos dados. A Regressão estima **82,9%**. As duas rodadas aparecem no **Histórico**.

![Resultado da Árvore de Decisão para o caso C01, com probabilidade de evasão de 79,3%](experimentos/02-arvore.png)

## Resultados

Os modelos foram avaliados nos mesmos **726 casos de teste**. Evasão é a classe positiva e o limiar de classificação é 50%.

| Modelo | Precisão | Recall | F1 |
| --- | ---: | ---: | ---: |
| Árvore de Decisão | 87,07% | 80,63% | 83,73% |
| Regressão Logística | 85,82% | 80,99% | 83,33% |

A Árvore gerou menos falsos alertas (34 contra 38). A Regressão identificou um caso a mais de evasão (230 contra 229).

- [Relatório final (PDF)](experimentos/relatorio.pdf) — passo a passo com capturas da interface e matrizes de confusão.
- [12 casos reais do teste](experimentos/casos_interface.csv) — seis casos de evasão e seis de formatura, com as entradas e o gabarito.
- [24 previsões na interface](experimentos/resultados_interface.csv) — cada caso executado nos dois modelos.
- [Métricas do teste completo (JSON)](experimentos/metricas_teste.json).

## Como funciona

A interface foi feita com React, TypeScript e Tailwind CSS. O arquivo [`backend/main.py`](backend/main.py) inicia o FastAPI e disponibiliza os modelos. O arquivo [`backend/experiment.py`](backend/experiment.py) prepara os dados, treina os modelos com scikit-learn e calcula as métricas.

A avaliação usa uma divisão estratificada de 80% para treino e 20% para teste, com semente 42. Foram incluídos os desfechos `Dropout` e `Graduate`, com exclusão de `Enrolled` por ter desfecho em aberto. Na Regressão Logística, as variáveis numéricas são padronizadas com parâmetros calculados no treino. O estudo descreve o desempenho em uma instituição portuguesa.

Base *Predict Students’ Dropout and Academic Success*, de Valentim Realinho, Mónica V. Martins, Jorge Machado e Luís M. T. Baptista. [UCI Machine Learning Repository](https://doi.org/10.24432/C5MC89).

## Reproduzir os experimentos

Na raiz do projeto, gere as métricas e execute o teste da API:

```powershell
.\.venv\Scripts\python.exe -m backend.experiment
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest backend -q
```

Para reproduzir as capturas e o relatório, deixe a API ativa e use o Microsoft Edge. Em outro terminal:

```powershell
.\.venv\Scripts\python.exe -m pip install playwright==1.65.2 reportlab==5.1.2
pnpm build
pnpm preview --host 127.0.0.1 --port 5174 --strictPort
```

Em um terceiro terminal:

```powershell
.\.venv\Scripts\python.exe experimentos/testar_interface.py
.\.venv\Scripts\python.exe make_report.py
```
