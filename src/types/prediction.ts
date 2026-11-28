// Define o contrato exato de entrada esperado pelo endpoint POST /predict do FastAPI
export interface PredictionRequest {
  // Algoritmo de Machine Learning selecionado para a inferência
  model_type: 'decision_tree' | 'logistic_regression';
  // Indica se as mensalidades estão em dia (1 = Sim, 0 = Não)
  tuition_fees_up_to_date: 0 | 1;
  // Indica se o estudante é bolsista (1 = Sim, 0 = Não)
  scholarship_holder: 0 | 1;
  // Indica se o estudante possui dívidas (1 = Sim, 0 = Não)
  debtor: 0 | 1;
  // Idade do estudante no momento da matrícula
  age_at_enrollment: number;
  // Gênero do estudante conforme codificação do dataset (1 = Masculino, 0 = Feminino)
  gender: 0 | 1;
  // Quantidade de disciplinas aprovadas no 1º semestre
  units_1st_sem_approved: number;
  // Nota média obtida no 1º semestre (escala de 0 a 20)
  units_1st_sem_grade: number;
}

// Define o contrato exato de saída retornado pelo endpoint POST /predict do FastAPI
export interface PredictionResponse {
  // Modelo efetivamente utilizado na predição
  model_used: 'decision_tree' | 'logistic_regression';
  // Classe binária prevista pelo modelo (1 = Evasão, 0 = Tendência à Formatura)
  prediction: 0 | 1;
  // Rótulo descritivo da classe retornada pelo backend
  label: string;
  // Probabilidade de evasão na escala de 0 a 1 (ex: 0.329 para 32.9%)
  probability: number;
}
