import json
from pathlib import Path

import pandas as pd
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from backend.experiment import calcular_metricas

root = Path("experimentos")
data = json.loads((root / "metricas_teste.json").read_text(encoding="utf-8"))
runs = pd.read_csv(root / "resultados_interface.csv")
cases = pd.read_csv(root / "casos_interface.csv")
models = {"decision_tree": "Árvore de Decisão", "logistic_regression": "Regressão Logística"}
source = "https://doi.org/10.24432/C5MC89"
repo = "https://github.com/ArthurGrayt/TF---SAD/tree/backend-radar-evasao"
navy = colors.HexColor("#152b35")
green = colors.HexColor("#176448")
styles = getSampleStyleSheet()
styles["Title"].textColor = navy
styles["Heading2"].textColor = green
styles["BodyText"].leading = 15
styles["BodyText"].spaceAfter = 8
styles.add(ParagraphStyle("CaptionX", parent=styles["BodyText"], fontSize=9, alignment=TA_CENTER, textColor=navy))
story = []


def p(text, style="BodyText"):
    story.append(Paragraph(text, styles[style]))


def table(rows, widths):
    grid = Table(rows, colWidths=widths, repeatRows=1, hAlign="LEFT")
    grid.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), green),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#edf4f1")]),
        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.extend([grid, Spacer(1, 8)])


def picture(filename, caption, width):
    story.append(Image(str(root / filename), width=width, height=width * 760 / 1200))
    p(caption, "CaptionX")


def pct(value):
    return f"{value:.2%}".replace(".", ",")


def metric_table(metrics):
    rows = [["Modelo", "VP", "FP", "VN", "FN", "Precisão", "Recall", "F1"]]
    for key, label in models.items():
        m = metrics[key]
        rows.append([label, m["vp"], m["fp"], m["vn"], m["fn"], pct(m["precision"]), pct(m["recall"]), pct(m["f1"])])
    table(rows, [117, 31, 31, 31, 31, 60, 60, 60])


p("Radar de Evasão", "Title")
p("Projeto Final de Sistemas de Apoio à Decisão · 2026", "CaptionX")
p("Objetivo", "Heading2")
p("Estimar o risco de evasão de estudantes do ensino superior a partir de sete indicadores disponíveis ao fim do primeiro semestre. A interface permite escolher uma técnica, comparar a previsão para a mesma entrada e consultar o histórico.")
p("O formulário recebe idade na matrícula, gênero conforme a codificação da base, mensalidade em dia, bolsa de estudos, existência de dívidas, disciplinas aprovadas no primeiro semestre e nota média no primeiro semestre (0 a 20).")
p("Base de dados", "Heading2")
p(f'<i>Predict Students\' Dropout and Academic Success</i>, UCI Machine Learning Repository. <a href="{source}" color="#176448">Consultar base oficial</a>.')
p("Como o sistema foi avaliado", "Heading2")
p("A classificação usa evasão (Dropout = 1) e formatura (Graduate = 0). Estudantes com desfecho em aberto (Enrolled) foram excluídos. A divisão estratificada com semente 42 usou 2.904 estudantes para treino e 726 para teste.")
p("A Árvore de Decisão usa profundidade máxima de 5 e no mínimo 15 amostras por folha. A Regressão Logística padroniza idade, disciplinas aprovadas e nota com parâmetros obtidos no treino. Ambas usam as mesmas sete entradas e classificam como evasão quando a probabilidade estimada é de pelo menos 50%.")
p("Código-fonte", "Heading2")
p(f'<a href="{repo}" color="#176448">{repo}</a>')
p("O código está disponível na branch backend-radar-evasao do repositório público do projeto.")

story.append(PageBreak())
p("Como usar a interface", "Title")
p("1. Selecione o algoritmo e preencha o perfil", "Heading2")
p("No exemplo C01, a Árvore de Decisão recebe mensalidade em dia, estudante sem bolsa e sem dívidas, gênero feminino, idade 18, nenhuma disciplina aprovada e nota média zero.")
picture("01-formulario.png", "Figura 1. Formulário preenchido com os dados do caso C01.", 425)
p("2. Execute a predição", "Heading2")
p("Clique em Executar Predição. O resultado mostra o modelo escolhido, a probabilidade estimada de evasão e a classificação.")

story.append(PageBreak())
p("Comparação na interface", "Title")
picture("02-arvore.png", "Figura 2. Resultado do caso C01 com a Árvore de Decisão.", 385)
p("3. Teste o outro algoritmo com a mesma entrada", "Heading2")
p("Clique em Testar na Regressão Logística para comparar a previsão sem redigitar os dados. O histórico mantém as duas rodadas.")
picture("03-regressao.png", "Figura 3. Resultado do mesmo caso com a Regressão Logística.", 385)

story.append(PageBreak())
p("Resultados dos experimentos", "Title")
p("Doze casos executados na interface", "Heading2")
p("Foram sorteados seis casos reais de cada classe no conjunto de teste, entre os registros compatíveis com os limites e a precisão decimal do formulário. Cada entrada passou pelos dois modelos no navegador conectado à API.")
rows = [["Caso", "Linha UCI", "Gabarito", "Árvore / risco", "Regressão / risco"]]
for case in cases.itertuples():
    group = runs[runs["caso"].eq(case.caso)].set_index("model_used")
    results = [f"{int(group.loc[m, 'prediction'])} / {pct(group.loc[m, 'probability'])}" for m in models]
    rows.append([case.caso, case.linha_uci, case.gabarito, *results])
table(rows, [50, 70, 66, 110, 128])
p("Gabarito e previsão: 1 = evasão e 0 = formatura. O percentual é a probabilidade de evasão.")
interface_metrics = {
    model: calcular_metricas(group["gabarito"], group["prediction"])
    for model, group in runs.groupby("model_used")
}
metric_table(interface_metrics)
p("VP = verdadeiros positivos, FP = falsos positivos, VN = verdadeiros negativos e FN = falsos negativos. Precisão, recall e F1 referem-se à classe evasão.")

story.append(PageBreak())
p("Avaliação no conjunto de teste", "Title")
p("O teste completo tem 284 casos de evasão e 442 casos de formatura. Os dois modelos foram avaliados sobre esses mesmos 726 registros.")
metric_table(data["modelos"])
p("A Árvore teve maior precisão e F1. A Regressão encontrou um caso a mais de evasão (230 contra 229) e gerou quatro falsos alertas a mais (38 contra 34). A diferença de F1 foi de cerca de 0,40 ponto percentual.")
p("Implicações para o uso acadêmico", "Heading2")
p("A escolha do algoritmo depende do custo atribuído aos alertas falsos e aos casos de evasão que passam sem alerta. A comparação descreve este conjunto de teste e este recorte de duas classes. A amostra de 12 casos serve para demonstrar o fluxo na interface. Para uma avaliação em outra instituição, seria necessário testar os modelos com dados locais.")


def footer(canvas, doc):
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(navy)
    canvas.drawString(27 * mm, 15 * mm, "Radar de Evasão")
    canvas.drawRightString(doc.pagesize[0] - 27 * mm, 15 * mm, str(doc.page))


doc = SimpleDocTemplate(str(root / "relatorio.pdf"), pagesize=(210 * mm, 297 * mm),
                        leftMargin=27 * mm, rightMargin=27 * mm,
                        topMargin=22 * mm, bottomMargin=22 * mm, title="Radar de Evasão")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
