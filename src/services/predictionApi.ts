// Importa os tipos de dados do formulário e do resultado da predição
import type { ExperimentFormData, PredictionResult } from '../types/experiment';

// Duração mínima padrão da tela de carregamento em milissegundos (10 segundos)
export const MINIMUM_LOADING_DURATION_MS = 10000;

// Garante um tempo mínimo de exibição para a animação de progresso fluir sem cortes
export function waitMinimumDuration(
  ms: number = MINIMUM_LOADING_DURATION_MS,
): Promise<void> {
  // Retorna uma Promise resolvida após o intervalo especificado
  return new Promise((resolve) => {
    // Agenda a resolução do timer na janela do navegador
    window.setTimeout(resolve, ms);
  });
}

// Executa a requisição de predição (simulação pronta para substituição por fetch real)
export async function executePredictionRequest(
  data: ExperimentFormData,
): Promise<PredictionResult> {
  // Simula uma latência de rede curta antes do retorno do modelo
  await waitMinimumDuration(320);

  // Inicia uma pontuação base heurística para o cálculo demonstrativo
  let riskScore = 36;

  // Aumenta o risco caso a mensalidade não esteja em dia
  if (!data.mensalidadeEmDia) riskScore += 24;
  // Aumenta o risco caso o estudante possua dívidas financeiras
  if (data.possuiDividas) riskScore += 22;
  // Reduz o risco caso o estudante possua bolsa de estudos
  if (data.isBolsista) riskScore -= 12;

  // Ajusta o risco conforme o número de disciplinas aprovadas no 1º semestre
  riskScore -= (data.disciplinasAprovadas - 5) * 3.8;
  // Ajusta o risco conforme a nota média na escala de 0 a 20
  riskScore -= (data.notaMedia - 12) * 2.1;

  // Aplica um pequeno deslocamento determinístico por algoritmo para diferenciar os modelos
  if (data.algoritmo === 'logistic_regression') {
    // Ajuste fino característico da curva sigmoide logística
    riskScore += 1.4;
  }

  // Limita a probabilidade final entre 2% e 98% com uma casa decimal
  const probabilidadeEvasao = Number(
    Math.min(98, Math.max(2, riskScore)).toFixed(1),
  );

  // Retorna o objeto estruturado da predição (substituir pelo retorno do fetch real futuramente)
  return {
    // Identificador do algoritmo executado
    algoritmo: data.algoritmo,
    // Probabilidade percentual calculada
    probabilidadeEvasao,
    // Classifica como alto risco a partir de 50%
    classificacao: probabilidadeEvasao >= 50 ? 'alto_risco' : 'baixo_risco',
    // Preserva uma cópia dos dados de entrada para resumo e reteste no outro modelo
    formData: { ...data },
    // Registra o instante exato da conclusão
    executedAt: new Date().toISOString(),
  };
}
