// Importa os hooks de efeito, referência e estado do React
import { useEffect, useRef, useState } from 'react';
// Importa os ícones de modelo, check e carregamento da biblioteca lucide-react
import { Activity, Check, GitBranch, Loader2 } from 'lucide-react';
// Importa a constante de duração mínima da animação de progresso
import { MINIMUM_LOADING_DURATION_MS } from '../services/predictionApi';
// Importa o tipo que representa os algoritmos disponíveis
import type { AlgorithmType } from '../types/experiment';

// Define as propriedades aceitas pelo componente de tela de carregamento
interface LoadingStateProps {
  // Algoritmo de Machine Learning atualmente em execução
  modelType: AlgorithmType;
}

// Metadados visuais para identificar o modelo exibido na faixa superior do card
const MODEL_BADGE_INFO: Record<
  AlgorithmType,
  {
    // Nome legível do algoritmo
    label: string;
    // Ícone associado ao algoritmo
    Icon: typeof GitBranch;
  }
> = {
  // Configuração da badge para Árvore de Decisão
  decision_tree: {
    // Rótulo exibido no topo
    label: 'Árvore de Decisão',
    // Ícone de ramificação
    Icon: GitBranch,
  },
  // Configuração da badge para Regressão Logística
  logistic_regression: {
    // Rótulo exibido no topo
    label: 'Regressão Logística',
    // Ícone de curva/atividade
    Icon: Activity,
  },
};

// Retorna a lista ordenada das 4 etapas de processamento conforme o modelo escolhido
function getProcessingSteps(modelType: AlgorithmType): string[] {
  // Verifica se o modelo em execução é Regressão Logística
  const isLogistic = modelType === 'logistic_regression';

  // Retorna as 4 etapas na ordem exata de execução
  return [
    // Etapa 1: comum a ambos os modelos
    'Validando indicadores do estudante...',
    // Etapa 2: específica do pré-processamento ou estrutura do modelo
    isLogistic
      ? 'Normalizando variáveis numéricas (StandardScaler)...'
      : 'Carregando estrutura de nós da árvore...',
    // Etapa 3: específica do método de inferência
    isLogistic
      ? 'Aplicando pesos lineares e curva sigmoide...'
      : 'Percorrendo regras de decisão (se-então)...',
    // Etapa 4: comum a ambos os modelos
    'Calculando probabilidade final de evasão...',
  ];
}

// Renderiza o card centralizado de carregamento com badge aprimorada, barra GPU e 4 etapas em 10s
export function LoadingState({ modelType }: LoadingStateProps) {
  // Referência direta para animar a barra de progresso via transform: scaleX sem causar re-renders
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  // Referência direta para atualizar o texto da porcentagem a 60/120fps sem re-renders
  const percentTextRef = useRef<HTMLSpanElement | null>(null);
  // Referência para atualizar o atributo ARIA aria-valuenow da barra de progresso
  const progressTrackRef = useRef<HTMLDivElement | null>(null);

  // Controla apenas as 4 transições de etapa (0 a 3 em andamento, 4 quando todas concluem)
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  // Extrai ícone e rótulo do modelo selecionado para o cabeçalho do card
  const { label: modelLabel, Icon: ModelIcon } = MODEL_BADGE_INFO[modelType];
  // Obtém as 4 mensagens de etapa específicas para o modelo atual
  const steps = getProcessingSteps(modelType);
  // Indica se todas as 4 etapas já foram concluídas
  const isAllDone = activeStepIndex >= steps.length;

  // Executa a animação contínua de 0% a 100% deixando ~350ms em 100% para leitura final
  useEffect(() => {
    // Reinicia o índice da etapa ativa caso o modelo mude
    setActiveStepIndex(0);

    // Duração do preenchimento da barra deixando uma breve pausa final com todas as etapas concluídas
    const progressDurationMs = Math.max(400, MINIMUM_LOADING_DURATION_MS - 350);

    // Verifica se o usuário prefere movimento reduzido no sistema operacional
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Registra o timestamp inicial da animação
    const startTime = performance.now();
    // Armazena o ID do frame agendado para limpeza segura na desmontagem
    let animationFrameId = 0;

    // Atualiza barra e porcentagem a cada frame respeitando o orçamento de tempo
    const updateFrame = (now: number) => {
      // Calcula o progresso linear normalizado entre 0 e 1
      const elapsed = now - startTime;
      const linearProgress = Math.min(1, elapsed / progressDurationMs);

      // Aplica desaceleração suave e equilibrada (~2.4s por etapa) ou avanço linear no modo reduzido
      const easedProgress = prefersReducedMotion
        ? linearProgress
        : 1 - Math.pow(1 - linearProgress, 1.15);

      // Calcula a porcentagem inteira arredondada entre 0 e 100
      const percent = Math.min(100, Math.round(easedProgress * 100));

      // Atualiza a escala horizontal na GPU diretamente no DOM (composite-only)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${easedProgress})`;
      }

      // Atualiza o número em destaque diretamente no nó de texto
      if (percentTextRef.current) {
        percentTextRef.current.textContent = `${percent}%`;
      }

      // Atualiza o valor acessível para leitores de tela
      if (progressTrackRef.current) {
        progressTrackRef.current.setAttribute('aria-valuenow', String(percent));
      }

      // Calcula qual etapa está ativa com base na faixa de porcentagem
      const nextStep =
        percent >= 100 ? 4 : Math.min(3, Math.floor(percent / 25));

      // Atualiza o estado React apenas quando há troca real de etapa
      setActiveStepIndex((prevStep) =>
        prevStep === nextStep ? prevStep : nextStep,
      );

      // Continua agendando frames enquanto não atingir 100%
      if (linearProgress < 1) {
        animationFrameId = window.requestAnimationFrame(updateFrame);
      }
    };

    // Inicia o loop de animação no próximo frame disponível
    animationFrameId = window.requestAnimationFrame(updateFrame);

    // Cancela o frame pendente caso o componente seja desmontado antes do fim
    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [modelType]);

  // Renderiza o card centralizado seguindo exatamente a paleta escura Verde IFMG / Esmeralda
  return (
    // Card centralizado com moldura refinada, divisão em faixas e entrada única suave
    <div className="w-full max-w-[580px] mx-auto bg-[#111920] rounded-2xl border-[1.5px] border-[#1F2E38] shadow-[0_8px_36px_rgba(0,0,0,0.55)] overflow-hidden animate-loading-card">
      {/* 1. Faixa superior dedicada à badge do modelo em execução e status ao vivo */}
      <div className="bg-[#0D161E]/85 border-b border-[#1F2E38] px-6 sm:px-7 py-4 flex items-center justify-between gap-4">
        {/* Badge principal com ícone enquadrado e identificação em duas linhas */}
        <div className="inline-flex items-center gap-3 min-w-0">
          {/* Caixa do ícone espelhando o estilo dos cartões do formulário */}
          <div className="w-9 h-9 shrink-0 rounded-lg bg-[#111920] border border-[#2F9E41]/40 flex items-center justify-center text-emerald-400">
            {/* Ícone representativo do algoritmo em execução */}
            <ModelIcon className="w-4 h-4" />
          </div>

          {/* Textos da badge com hierarquia clara */}
          <div className="min-w-0">
            {/* Micro-rótulo institucional em caixa alta */}
            <span className="block text-[10px] font-semibold tracking-[0.12em] uppercase text-[#94A3B8]">
              Motor Preditivo
            </span>
            {/* Nome do modelo selecionado em destaque */}
            <span className="block text-sm font-semibold text-[#FFFFFF] leading-tight mt-0.5 truncate">
              {modelLabel}
            </span>
          </div>
        </div>

        {/* Pílula de status em tempo real à direita */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 shrink-0">
          {/* Indicador vivo com halo pulsante respeitando prefers-reduced-motion */}
          <span className="relative flex h-2 w-2">
            {!isAllDone && (
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          {/* Texto do status atual */}
          <span className="text-[11px] font-semibold text-emerald-300">
            {isAllDone ? 'Concluído' : 'Em execução'}
          </span>
        </div>
      </div>

      {/* 2. Bloco principal de progresso com leitura horizontal e barra esmeralda */}
      <div className="px-6 sm:px-7 pt-6 pb-5">
        {/* Cabeçalho do progresso alinhando etapa atual à esquerda e percentual à direita */}
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            {/* Rótulo de seção em caixa alta */}
            <span className="block text-xs font-semibold tracking-wider uppercase text-[#94A3B8]">
              Progresso da Análise
            </span>
            {/* Contador textual da etapa em andamento */}
            <p className="text-sm font-medium text-[#CBD5E1] mt-1 tabular-nums">
              {isAllDone
                ? 'Todas as etapas concluídas'
                : `Etapa ${activeStepIndex + 1} de ${steps.length}`}
            </p>
          </div>

          {/* Porcentagem grande com dígitos tabulares para evitar tremor horizontal */}
          <span
            ref={percentTextRef}
            className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-[#FFFFFF] leading-none"
          >
            0%
          </span>
        </div>

        {/* Trilha da barra de progresso acessível */}
        <div
          ref={progressTrackRef}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-label="Progresso da predição"
          className="w-full h-2.5 rounded-full bg-[#0A0F14] border border-[#1F2E38] p-[1px] overflow-hidden"
        >
          {/* Preenchimento esmeralda animado exclusivamente via transform: scaleX */}
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#1E5E2A] via-[#2F9E41] to-[#10B981]"
          />
        </div>
      </div>

      {/* 3. Lista vertical das 4 etapas que avançam conforme a porcentagem sobe */}
      <div className="px-6 sm:px-7 pb-6">
        {/* Linha divisória sutil separando a barra de progresso das etapas */}
        <div className="h-px w-full bg-[#1F2E38] mb-5" />

        {/* Lista acessível anunciando mudanças de etapa */}
        <ul aria-live="polite" className="flex flex-col gap-2.5">
          {steps.map((stepText, index) => {
            // Determina se a etapa já foi concluída
            const isCompleted = index < activeStepIndex;
            // Determina se esta é a etapa atualmente em execução
            const isCurrent = index === activeStepIndex;

            // Renderiza cada linha da lista com estado visual e etiqueta lateral
            return (
              <li
                // Chave única da etapa
                key={stepText}
                // Aplica destaque discreto na etapa atual e opacidade reduzida nas próximas
                className={
                  isCurrent
                    ? 'flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0D161E] border border-[#2F9E41]/40 transition-[opacity,background-color,border-color] duration-200'
                    : isCompleted
                      ? 'flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-transparent transition-[opacity,background-color,border-color] duration-200'
                      : 'flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-transparent opacity-45 transition-[opacity,background-color,border-color] duration-200'
                }
              >
                {/* Agrupamento esquerdo com indicador de estado e texto da etapa */}
                <div className="flex items-center gap-3 min-w-0">
                  {/* Ícone indicador do estado da etapa: check verde, spinner ou número */}
                  {isCompleted ? (
                    <span className="w-6 h-6 shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center animate-step-check">
                      {/* Ícone de confirmação para etapas concluídas */}
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  ) : isCurrent ? (
                    <span className="w-6 h-6 shrink-0 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                      {/* Spinner giratório para a etapa em execução */}
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    </span>
                  ) : (
                    <span className="w-6 h-6 shrink-0 rounded-full border border-[#243B48] flex items-center justify-center text-[10px] font-semibold tabular-nums text-[#64748B]">
                      {/* Número da etapa futura */}
                      {`0${index + 1}`}
                    </span>
                  )}

                  {/* Texto descritivo da etapa com contraste proporcional ao estado */}
                  <span
                    className={
                      isCurrent
                        ? 'text-sm font-medium text-[#FFFFFF] truncate'
                        : isCompleted
                          ? 'text-sm text-[#CBD5E1] truncate'
                          : 'text-sm text-[#94A3B8] truncate'
                    }
                  >
                    {stepText}
                  </span>
                </div>

                {/* Etiqueta lateral discreta indicando o estado da etapa */}
                {isCompleted && (
                  <span className="text-[11px] font-medium text-emerald-400/80 shrink-0">
                    Concluída
                  </span>
                )}
                {isCurrent && (
                  <span className="text-[11px] font-medium text-emerald-300 shrink-0">
                    Processando
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
