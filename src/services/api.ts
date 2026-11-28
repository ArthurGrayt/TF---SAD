// Importa o tipo de dados do formulário da interface
import type { ExperimentFormData } from '../types/experiment';
// Importa as interfaces exatas do contrato de requisição e resposta do FastAPI
import type {
  PredictionRequest,
  PredictionResponse,
} from '../types/prediction';
// Importa o utilitário de espera mínima para simular latência no modo mock
import { waitMinimumDuration } from './predictionApi';

// Converte valores booleanos, numéricos ou textuais ('1'/'0') para flag binária estrita (0 ou 1)
function toBinaryFlag(value: unknown): 0 | 1 {
  // Trata booleano diretamente
  if (typeof value === 'boolean') return value ? 1 : 0;
  // Trata string numérica ou booleana
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === '1' || normalized === 'true' ? 1 : 0;
  }
  // Trata valores numéricos convertendo qualquer valor diferente de zero para 1
  return Number(value) ? 1 : 0;
}

// Sanitiza campos numéricos convertendo eventual vírgula decimal em ponto e garantindo Number válido
function toSanitizedNumber(value: unknown): number {
  // Converte vírgula para ponto caso o valor tenha vindo como string localizada
  const raw =
    typeof value === 'string' ? value.trim().replace(',', '.') : value;
  // Converte para tipo Number nativo
  const parsed = Number(raw);
  // Garante retorno numérico finito (fallback 0 se inválido)
  return Number.isFinite(parsed) ? parsed : 0;
}

// Sanitiza todo o payload antes de enviá-lo ao backend ou ao simulador mock
function sanitizePredictionPayload(
  payload: PredictionRequest,
): PredictionRequest {
  // Retorna o objeto com todos os tipos garantidos conforme o schema Pydantic do FastAPI
  return {
    // Mantém o tipo do modelo selecionado
    model_type: payload.model_type,
    // Garante 0 ou 1 para mensalidade em dia
    tuition_fees_up_to_date: toBinaryFlag(payload.tuition_fees_up_to_date),
    // Garante 0 ou 1 para bolsista
    scholarship_holder: toBinaryFlag(payload.scholarship_holder),
    // Garante 0 ou 1 para dívidas
    debtor: toBinaryFlag(payload.debtor),
    // Garante inteiro/numérico válido para idade na matrícula
    age_at_enrollment: toSanitizedNumber(payload.age_at_enrollment),
    // Garante 0 ou 1 para gênero
    gender: toBinaryFlag(payload.gender),
    // Garante número válido para disciplinas aprovadas
    units_1st_sem_approved: toSanitizedNumber(payload.units_1st_sem_approved),
    // Garante número válido com ponto decimal na nota média
    units_1st_sem_grade: toSanitizedNumber(payload.units_1st_sem_grade),
  };
}

// Converte os dados do formulário React para o formato exato esperado pelo FastAPI
export function buildPredictionRequest(
  data: ExperimentFormData,
): PredictionRequest {
  // Monta e sanitiza o payload de predição
  return sanitizePredictionPayload({
    model_type: data.algoritmo,
    tuition_fees_up_to_date: toBinaryFlag(data.mensalidadeEmDia),
    scholarship_holder: toBinaryFlag(data.isBolsista),
    debtor: toBinaryFlag(data.possuiDividas),
    age_at_enrollment: toSanitizedNumber(data.idadeMatricula),
    gender: toBinaryFlag(data.genero),
    units_1st_sem_approved: toSanitizedNumber(data.disciplinasAprovadas),
    units_1st_sem_grade: toSanitizedNumber(data.notaMedia),
  });
}

// Gera uma resposta simulada coerente com os dados recebidos quando VITE_USE_MOCK=true
async function simulatePredictionResponse(
  payload: PredictionRequest,
): Promise<PredictionResponse> {
  // Simula uma latência curta de rede antes da resposta do modelo
  await waitMinimumDuration(320);

  // Calcula uma pontuação heurística base entre 0 e 100
  let riskScore = 36;

  // Penaliza caso a mensalidade não esteja em dia
  if (payload.tuition_fees_up_to_date === 0) riskScore += 24;
  // Penaliza caso o estudante possua dívidas
  if (payload.debtor === 1) riskScore += 22;
  // Reduz o risco caso seja bolsista
  if (payload.scholarship_holder === 1) riskScore -= 12;

  // Ajusta conforme o desempenho acadêmico no 1º semestre
  riskScore -= (payload.units_1st_sem_approved - 5) * 3.8;
  riskScore -= (payload.units_1st_sem_grade - 12) * 2.1;

  // Diferencia levemente a saída quando o modelo é Regressão Logística
  if (payload.model_type === 'logistic_regression') {
    riskScore += 1.4;
  }

  // Converte para probabilidade na escala 0..1 com 3 casas decimais (ex: 0.329)
  const clampedPercent = Math.min(98, Math.max(2, riskScore));
  const probability = Number((clampedPercent / 100).toFixed(3));
  // Define a classe binária a partir do limiar de 0.5
  const prediction: 0 | 1 = probability >= 0.5 ? 1 : 0;

  // Retorna o objeto exatamente no contrato PredictionResponse
  return {
    model_used: payload.model_type,
    prediction,
    label: prediction === 1 ? 'Evasão' : 'Tendência à Formatura',
    probability,
  };
}

// Extrai a mensagem de erro retornada pelo FastAPI (detail string, lista Pydantic ou message)
async function extractFastApiErrorMessage(response: Response): Promise<string> {
  try {
    // Tenta ler o corpo JSON de erro da resposta
    const errorBody: unknown = await response.json();
    if (errorBody && typeof errorBody === 'object') {
      const record = errorBody as Record<string, unknown>;
      // Caso padrão do FastAPI: { detail: "Mensagem..." }
      if (typeof record.detail === 'string' && record.detail.trim() !== '') {
        return record.detail;
      }
      // Caso de erro de validação do Pydantic: { detail: [{ msg: "..." }] }
      if (Array.isArray(record.detail) && record.detail.length > 0) {
        const firstIssue = record.detail[0] as Record<string, unknown>;
        if (firstIssue && typeof firstIssue.msg === 'string') {
          return firstIssue.msg;
        }
      }
      // Fallback caso o servidor retorne { message: "..." }
      if (typeof record.message === 'string' && record.message.trim() !== '') {
        return record.message;
      }
    }
  } catch {
    // Ignora falha ao fazer parse do corpo de erro
  }

  // Retorna mensagem clara com o código HTTP quando não há detalhe JSON
  return `O servidor retornou um erro (HTTP ${response.status}).`;
}

// Envia os indicadores do estudante para predição no FastAPI ou retorna mock conforme .env
export async function predictDropout(
  payload: PredictionRequest,
): Promise<PredictionResponse> {
  // Sanitiza todos os campos antes de processar ou enviar via rede
  const sanitizedPayload = sanitizePredictionPayload(payload);

  // Usa o modo simulado quando VITE_USE_MOCK estiver configurado como 'true'
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    return simulatePredictionResponse(sanitizedPayload);
  }

  // Remove eventual barra final da URL base para montar o endpoint /predict
  const baseUrl = (
    import.meta.env.VITE_API_URL || 'http://localhost:8000'
  ).replace(/\/+$/, '');
  const endpoint = `${baseUrl}/predict`;

  let response: Response;
  try {
    // Executa requisição POST enviando o payload sanitizado em JSON
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sanitizedPayload),
    });
  } catch {
    // Lança erro amigável quando o servidor FastAPI está offline ou inacessível
    throw new Error(
      'Não foi possível conectar ao servidor. Verifique se a API FastAPI está em execução.',
    );
  }

  // Lança erro com a mensagem retornada pelo FastAPI caso o status não seja 2xx
  if (!response.ok) {
    const serverMessage = await extractFastApiErrorMessage(response);
    throw new Error(serverMessage);
  }

  // Converte e retorna a resposta tipada do backend
  return (await response.json()) as PredictionResponse;
}
