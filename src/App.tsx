// Importa os hooks useEffect e useState para gerenciar estado e persistência
import { useEffect, useState } from 'react';
// Importa a barra de navegação superior compacta
import { Navbar } from './components/Navbar';
// Importa o formulário principal de experimento preditivo
import { ExperimentForm } from './components/ExperimentForm';
// Importa o componente de carregamento dinâmico
import { LoadingState } from './components/LoadingState';
// Importa o card de resultado da predição
import { ResultCard } from './components/ResultCard';
// Importa a tela dedicada de histórico da sessão
import { HistoryDrawer } from './components/HistoryDrawer';
// Importa o serviço principal da API FastAPI e o conversor de payload
import { buildPredictionRequest, predictDropout } from './services/api';
// Importa o timer mínimo de exibição da tela de carregamento
import {
  MINIMUM_LOADING_DURATION_MS,
  waitMinimumDuration,
} from './services/predictionApi';
// Importa os tipos de visualização, algoritmo, dados do formulário, resultado e histórico
import {
  DEFAULT_EXPERIMENT_DATA,
  type AlgorithmType,
  type AppView,
  type ExperimentFormData,
  type HistoryEntry,
  type PredictionResult,
} from './types/experiment';

// Chave utilizada para persistir o histórico de experimentos no localStorage
const HISTORY_STORAGE_KEY = 'radar_evasao_history';

// Carrega o histórico salvo no localStorage com tratamento seguro para dados inválidos
function loadHistoryFromStorage(): HistoryEntry[] {
  try {
    // Lê o conteúdo serializado salvo no navegador
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    // Retorna lista vazia caso ainda não exista histórico salvo
    if (!raw) return [];

    // Faz o parse do JSON armazenado
    const parsed: unknown = JSON.parse(raw);
    // Garante que o valor recuperado é um array válido
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    // Em caso de JSON corrompido ou bloqueio de storage, inicia vazio sem quebrar a tela
    return [];
  }
}

// Componente raiz da aplicação Radar de Evasão
export default function App() {
  // Estado persistente que armazena todas as predições executadas (mais recente primeiro)
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    loadHistoryFromStorage(),
  );
  // Controla qual tela está ativa no fluxo ('form' | 'loading' | 'result' | 'history')
  const [view, setView] = useState<AppView>('form');
  // Preserva os últimos dados preenchidos no formulário para não perdê-los em caso de erro
  const [lastFormData, setLastFormData] = useState<ExperimentFormData>(
    DEFAULT_EXPERIMENT_DATA,
  );
  // Armazena o modelo selecionado para exibição na tela de carregamento
  const [activeModel, setActiveModel] = useState<AlgorithmType>('decision_tree');
  // Armazena o resultado retornado após a conclusão do Promise.all
  const [predictionResult, setPredictionResult] =
    useState<PredictionResult | null>(null);
  // Armazena eventual mensagem de erro caso a requisição de predição falhe
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sincroniza automaticamente qualquer alteração do histórico no localStorage
  useEffect(() => {
    try {
      // Grava a lista serializada no armazenamento local do navegador
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignora falhas de cota ou modo privado sem interromper a experiência
    }
  }, [history]);

  // Executa a chamada da API em paralelo com o timer mínimo via Promise.all
  const handleRunExperiment = async (data: ExperimentFormData) => {
    // Limpa qualquer erro anterior antes de iniciar a nova execução
    setErrorMessage(null);
    // Salva os dados atuais para preservá-los caso a chamada falhe e volte ao formulário
    setLastFormData({ ...data });
    // Registra o modelo escolhido para o badge do LoadingState
    setActiveModel(data.algoritmo);
    // Muda imediatamente para a tela de carregamento
    setView('loading');

    try {
      // Converte e sanitiza os campos do formulário para o contrato exato do FastAPI
      const requestPayload = buildPredictionRequest(data);

      // Aguarda em paralelo a resposta da API e a conclusão da animação mínima
      const [apiResponse] = await Promise.all([
        predictDropout(requestPayload),
        waitMinimumDuration(MINIMUM_LOADING_DURATION_MS),
      ]);

      // Converte a probabilidade de 0..1 para percentual 0..100 com uma casa decimal
      const probabilidadePercentual = Number(
        (apiResponse.probability * 100).toFixed(1),
      );
      // Define o instante de conclusão da predição
      const executedAt = new Date().toISOString();

      // Monta o objeto de resultado usado pelo ResultCard
      const mappedResult: PredictionResult = {
        algoritmo: apiResponse.model_used,
        probabilidadeEvasao: probabilidadePercentual,
        classificacao:
          apiResponse.prediction === 1 ? 'alto_risco' : 'baixo_risco',
        formData: { ...data },
        executedAt,
      };

      // Armazena o resultado obtido do modelo
      setPredictionResult(mappedResult);

      // Registra a nova rodada no topo do histórico com ID sequencial
      setHistory((prevHistory) => {
        // Calcula o próximo ID sequencial com base no maior ID já registrado
        const nextId =
          prevHistory.length > 0
            ? Math.max(...prevHistory.map((item) => item.id)) + 1
            : 1;

        // Monta o registro completo para persistência e exibição na tela de histórico
        const newEntry: HistoryEntry = {
          id: nextId,
          timestamp: executedAt,
          algoritmo: mappedResult.algoritmo,
          formData: mappedResult.formData,
          classificacao: mappedResult.classificacao,
          probabilidadeEvasao: mappedResult.probabilidadeEvasao,
        };

        // Retorna o array atualizado mantendo o item mais recente no início
        return [newEntry, ...prevHistory];
      });

      // Avança para a tela de resultado apenas após ambas as Promises concluírem
      setView('result');
    } catch (error) {
      // Extrai a mensagem retornada pelo serviço ou usa fallback amigável de conexão
      const message =
        error instanceof Error && error.message.trim() !== ''
          ? error.message
          : 'Não foi possível conectar ao servidor. Verifique se a API está online.';

      // Exibe o alerta no topo do card mantendo os dados preenchidos no formulário
      setErrorMessage(message);
      // Sai da tela de carregamento e retorna ao formulário
      setView('form');
    }
  };

  // Mantém os 7 indicadores do estudante, alterna o algoritmo e executa uma nova predição
  const handleTestOtherAlgorithm = () => {
    // Garante que existe um resultado anterior válido antes de reexecutar
    if (!predictionResult) return;

    // Seleciona o algoritmo oposto ao utilizado na predição atual
    const nextAlgorithm: AlgorithmType =
      predictionResult.algoritmo === 'decision_tree'
        ? 'logistic_regression'
        : 'decision_tree';

    // Reexecuta o fluxo completo preservando os 7 campos preenchidos pelo usuário
    void handleRunExperiment({
      ...predictionResult.formData,
      algoritmo: nextAlgorithm,
    });
  };

  // Zera o histórico em memória e remove a chave salva no localStorage
  const handleClearHistory = () => {
    // Limpa o estado da lista de histórico
    setHistory([]);
    try {
      // Remove explicitamente a chave armazenada no localStorage
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignora erro caso o storage esteja inacessível
    }
  };

  // Alterna entre a tela de histórico e o formulário sem interromper carregamentos ativos
  const handleToggleHistoryScreen = () => {
    // Evita sair da tela enquanto uma predição está em execução
    if (view === 'loading') return;
    // Alterna entre 'history' e 'form'
    setView((prevView) => (prevView === 'history' ? 'form' : 'history'));
  };

  // Renderiza a estrutura da página travada em 100dvh no desktop (lg+) sem rodapé
  return (
    // Wrapper raiz sem scroll vertical em desktop (lg:h-dvh lg:overflow-hidden) e fluido no mobile
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden bg-[#0A0F14] font-['Inter',sans-serif] text-[#FFFFFF] antialiased selection:bg-[#10B981] selection:text-[#061612] flex flex-col">
      {/* Barra de navegação no topo com contador e botão que abre a tela de histórico */}
      <Navbar
        historyCount={history.length}
        isHistoryActive={view === 'history'}
        onOpenHistory={handleToggleHistoryScreen}
      />

      {/* Área principal flexível alinhando o histórico ao topo e as demais telas ao centro */}
      <main
        className={
          view === 'history'
            ? 'w-full flex-1 min-h-0 flex items-start bg-[#0A0F14] py-6'
            : 'w-full flex-1 min-h-0 flex items-center bg-[#0A0F14] py-6 lg:py-3'
        }
      >
        {/* Container alinhado em 1120px garantindo equal edges com a Navbar */}
        <div className="w-full max-w-[1120px] mx-auto px-6 sm:px-8">
          {/* Renderiza o formulário quando a tela ativa for 'form' */}
          {view === 'form' && (
            <ExperimentForm
              initialData={lastFormData}
              onSubmitExperiment={handleRunExperiment}
              errorMessage={errorMessage}
            />
          )}

          {/* Renderiza o carregamento dinâmico quando a tela ativa for 'loading' */}
          {view === 'loading' && <LoadingState modelType={activeModel} />}

          {/* Renderiza o card de resultado completo após a conclusão do Promise.all */}
          {view === 'result' && predictionResult && (
            <ResultCard
              result={predictionResult}
              onNewExperiment={() => setView('form')}
              onTestOtherAlgorithm={handleTestOtherAlgorithm}
            />
          )}

          {/* Renderiza a tela dedicada de histórico da sessão quando ativa */}
          {view === 'history' && (
            <HistoryDrawer
              items={history}
              onBack={() => setView('form')}
              onClear={handleClearHistory}
            />
          )}
        </div>
      </main>
    </div>
  );
}
