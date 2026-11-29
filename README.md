# Radar de Evasão

Projeto final de Sistemas de Apoio à Decisão. O sistema compara Árvore de Decisão e Regressão Logística para estimar o risco de evasão no contexto do fim do primeiro semestre do ensino superior.

## Como executar

Requisitos: Python 3.12, Node.js e pnpm. A partir da raiz do repositório, no Windows:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r backend/requirements.txt
.venv\Scripts\python -m uvicorn backend.main:app --port 8000
```

Em outro terminal:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Abra http://localhost:5173. A interface usa a API por padrão. Se houver um arquivo `.env` local, use `VITE_USE_MOCK=false`. A documentação interativa do FastAPI está em http://localhost:8000/docs.

Selecione um modelo, preencha os sete campos e clique em **Executar Predição**. Use o botão para testar o outro algoritmo com os mesmos valores. A probabilidade exibida é a de evasão em ambos os resultados. A classe positiva é evasão (1), com limiar de 0,5.

## Base e avaliação

A [base oficial da UCI](https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success) está em `backend/data/data.csv`. A base é creditada a Valentim Realinho, Mónica V. Martins, Jorge Machado e Luís M. T. Baptista. DOI: [10.24432/C5MC89](https://doi.org/10.24432/C5MC89).

O experimento usa apenas os desfechos Dropout e Graduate e divide os casos de forma estratificada em 80% de treino e 20% de teste com semente 42. A Árvore limita a profundidade a 5 e exige 15 amostras por folha. Na Regressão Logística, as três variáveis numéricas são padronizadas com parâmetros ajustados somente no treino. Os quatro campos binários entram com a codificação 0/1.

```powershell
.venv\Scripts\python -m backend.experiment
.venv\Scripts\python -m pip install -r backend/requirements-dev.txt
.venv\Scripts\python -m pytest backend -q
```

- [Casos para a interface](experimentos/casos_interface.csv). Doze linhas reais do teste, com gabarito e número da linha (cabeçalho na linha 1).
- [Resultados da interface](experimentos/resultados_interface.csv). Duas execuções por caso, uma por modelo, realizadas no formulário conectado à API.
- [Métricas do conjunto de teste completo](experimentos/metricas_teste.json). Use os resultados em conjunto com os 12 casos de demonstração.
- [Relatório PDF](experimentos/relatorio.pdf).

O frontend original é do [repositório de ArthurGrayt](https://github.com/ArthurGrayt/TF---SAD). Este projeto usa os modelos como demonstração acadêmica. Os resultados refletem uma instituição portuguesa e o recorte binário estudado.

## Apresentação de 5 a 10 minutos

1. Descreva o problema, as sete entradas e a base UCI (1–2 min).
2. Abra o formulário, execute o caso C01 na Árvore e no botão de comparação e mostre o histórico (3–4 min).
3. Use as tabelas do relatório para comparar os falsos alertas, os casos de evasão não detectados e o F1 (1–2 min).

Para reproduzir a captura automatizada e gerar o relatório, mantenha a API ativa e use o Microsoft Edge:

```powershell
.venv\Scripts\python -m pip install playwright==1.65.2 reportlab==5.1.2
pnpm build
pnpm preview --host 127.0.0.1 --port 5174 --strictPort
```

Com a prévia em execução, abra outro terminal na raiz:

```powershell
.venv\Scripts\python experimentos/testar_interface.py
.venv\Scripts\python make_report.py
```
