// Define os dois algoritmos preditivos suportados pelo experimento
export type AlgorithmType = 'decision_tree' | 'logistic_regression';

// Define os valores aceitos para o campo de gênero conforme o UCI Dataset
export type GenderValue = '1' | '0';

// Define os estados possíveis da execução da predição no botão de ação
export type ExecutionStatus = 'idle' | 'loading' | 'done';

// Define as telas principais do fluxo do experimento na aplicação
export type AppView = 'form' | 'loading' | 'result' | 'history';

// Define a classificação qualitativa do risco de evasão retornado pela predição
export type RiskClassification = 'alto_risco' | 'baixo_risco';

// Estrutura do resultado retornado pela execução de uma predição
export interface PredictionResult {
  // Algoritmo que processou a análise preditiva
  algoritmo: AlgorithmType;
  // Probabilidade percentual estimada de evasão (0 a 100)
  probabilidadeEvasao: number;
  // Classificação final baseada no limiar de risco
  classificacao: RiskClassification;
  // Dados de entrada do estudante utilizados nesta predição
  formData: ExperimentFormData;
  // Carimbo de data/hora ISO da conclusão da predição
  executedAt: string;
}

// Estrutura de cada item armazenado no histórico persistente da sessão
export interface HistoryEntry {
  // Identificador sequencial da rodada (1, 2, 3...)
  id: number;
  // Data e hora ISO em que a predição foi concluída
  timestamp: string;
  // Algoritmo utilizado na execução
  algoritmo: AlgorithmType;
  // Os 7 valores de entrada do formulário testados nessa rodada
  formData: ExperimentFormData;
  // Classificação retornada pelo modelo
  classificacao: RiskClassification;
  // Probabilidade percentual estimada de evasão
  probabilidadeEvasao: number;
}

// Interface que representa todos os dados do formulário de novo experimento
export interface ExperimentFormData {
  // Algoritmo de Machine Learning selecionado pelo usuário
  algoritmo: AlgorithmType;
  // Indica se o estudante está com as mensalidades em dia
  mensalidadeEmDia: boolean;
  // Indica se o estudante possui bolsa de estudos
  isBolsista: boolean;
  // Indica se o estudante possui dívidas financeiras registradas
  possuiDividas: boolean;
  // Gênero do estudante ('1' para Masculino, '0' para Feminino)
  genero: GenderValue;
  // Idade do estudante no momento da matrícula
  idadeMatricula: number;
  // Quantidade de disciplinas aprovadas no primeiro semestre
  disciplinasAprovadas: number;
  // Nota média obtida no primeiro semestre na escala de 0 a 20
  notaMedia: number;
}

// Objeto com os valores iniciais padrão do formulário ao abrir ou limpar a tela
export const DEFAULT_EXPERIMENT_DATA: ExperimentFormData = {
  // Inicia com Árvore de Decisão selecionada por padrão
  algoritmo: 'decision_tree',
  // Inicia com mensalidade em dia ativada
  mensalidadeEmDia: true,
  // Inicia com bolsista desativado
  isBolsista: false,
  // Inicia com possui dívidas desativado
  possuiDividas: false,
  // Inicia com o gênero Masculino ('1') selecionado
  genero: '1',
  // Inicia com idade padrão de 20 anos na matrícula
  idadeMatricula: 20,
  // Inicia com 5 disciplinas aprovadas
  disciplinasAprovadas: 5,
  // Inicia com nota média de 13.5 na escala UCI (0 a 20)
  notaMedia: 13.5,
};
