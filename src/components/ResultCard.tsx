// Importa os ícones de modelo, alerta, confirmação e reinício da biblioteca lucide-react
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  RotateCcw,
} from 'lucide-react';
// Importa o tipo que representa o resultado completo da predição
import type { PredictionResult } from '../types/experiment';

// Define as propriedades aceitas pelo card de exibição do resultado
interface ResultCardProps {
  // Objeto contendo a saída do modelo e os dados de entrada do estudante
  result: PredictionResult;
  // Callback para retornar ao formulário principal
  onNewExperiment: () => void;
  // Callback para reexecutar os mesmos indicadores no algoritmo alternativo
  onTestOtherAlgorithm: () => void;
}

// Renderiza o card ampliado de resultado com veredito explícito e grade escaneável de indicadores
export function ResultCard({
  result,
  onNewExperiment,
  onTestOtherAlgorithm,
}: ResultCardProps) {
  // Verifica se o modelo executado foi Árvore de Decisão
  const isDecisionTree = result.algoritmo === 'decision_tree';
  // Verifica se a classificação final aponta alto risco de evasão
  const isHighRisk = result.classificacao === 'alto_risco';

  // Extrai os 7 indicadores do estudante para compor os blocos de resumo
  const {
    idadeMatricula,
    genero,
    notaMedia,
    disciplinasAprovadas,
    mensalidadeEmDia,
    isBolsista,
    possuiDividas,
  } = result.formData;

  // Define o ícone do algoritmo atual para o cabeçalho
  const CurrentModelIcon = isDecisionTree ? GitBranch : Activity;
  // Define o ícone do algoritmo alternativo para o botão de comparação
  const OtherModelIcon = isDecisionTree ? Activity : GitBranch;
  // Nome legível do modelo executado
  const currentModelLabel = isDecisionTree
    ? 'Árvore de Decisão'
    : 'Regressão Logística';
  // Texto dinâmico do botão que alterna e reexecuta no outro modelo
  const otherModelButtonLabel = isDecisionTree
    ? 'Testar na Regressão Logística'
    : 'Testar na Árvore de Decisão';

  // Lista dos 4 indicadores demográficos e acadêmicos exibidos na primeira linha da grade
  const academicMetrics = [
    {
      // Rótulo da idade na matrícula
      label: 'Idade na matrícula',
      // Valor formatado em anos
      value: `${idadeMatricula} anos`,
    },
    {
      // Rótulo do gênero do estudante
      label: 'Gênero',
      // Valor por extenso para leitura rápida
      value: genero === '1' ? 'Masculino' : 'Feminino',
    },
    {
      // Rótulo da nota média
      label: 'Nota média',
      // Valor na escala UCI de 0 a 20
      value: `${notaMedia} / 20`,
    },
    {
      // Rótulo das disciplinas aprovadas
      label: 'Aprovadas',
      // Valor com concordância singular/plural
      value: `${disciplinasAprovadas} ${
        disciplinasAprovadas === 1 ? 'disciplina' : 'disciplinas'
      }`,
    },
  ];

  // Lista dos 3 indicadores financeiros booleanos exibidos na segunda linha da grade
  const financialIndicators: Array<{
    // Nome do indicador financeiro
    label: string;
    // Texto Sim ou Não
    statusText: string;
    // Tom semântico da pílula para leitura imediata
    tone: 'positive' | 'negative' | 'neutral';
  }> = [
    {
      // Status da mensalidade
      label: 'Mensalidade em dia',
      // Sim ou Não
      statusText: mensalidadeEmDia ? 'Sim' : 'Não',
      // Verde quando em dia, rosa quando atrasada
      tone: mensalidadeEmDia ? 'positive' : 'negative',
    },
    {
      // Status de bolsa de estudos
      label: 'Bolsista',
      // Sim ou Não
      statusText: isBolsista ? 'Sim' : 'Não',
      // Verde quando bolsista, neutro quando não
      tone: isBolsista ? 'positive' : 'neutral',
    },
    {
      // Status de dívidas registradas
      label: 'Possui dívidas',
      // Sim ou Não
      statusText: possuiDividas ? 'Sim' : 'Não',
      // Rosa quando possui dívidas, verde quando não possui
      tone: possuiDividas ? 'negative' : 'positive',
    },
  ];

  // Retorna o card de resultado ampliado e alinhado à identidade visual do sistema
  return (
    // Container centralizado mais largo (820px) com entrada suave e borda sutil
    <div className="w-full max-w-[820px] mx-auto bg-[#111920] rounded-2xl border-[1.5px] border-[#1F2E38] shadow-[0_8px_36px_rgba(0,0,0,0.55)] overflow-hidden animate-loading-card">
      {/* Faixa superior alinhada ao padrão do LoadingState com modelo e badge de risco */}
      <div className="bg-[#0D161E]/85 border-b border-[#1F2E38] px-6 sm:px-8 py-4.5 flex items-center justify-between gap-4">
        {/* Badge estruturada do modelo com caixa de ícone e micro-rótulo */}
        <div className="inline-flex items-center gap-3 min-w-0">
          {/* Caixa do ícone do algoritmo */}
          <div className="w-9 h-9 shrink-0 rounded-lg bg-[#111920] border border-[#2F9E41]/40 flex items-center justify-center text-emerald-400">
            {/* Ícone representativo do modelo utilizado */}
            <CurrentModelIcon className="w-4 h-4" />
          </div>
          {/* Identificação textual do modelo */}
          <div className="min-w-0">
            {/* Micro-rótulo institucional */}
            <span className="block text-[10px] font-semibold tracking-[0.12em] uppercase text-[#94A3B8]">
              Motor Preditivo
            </span>
            {/* Nome do modelo utilizado */}
            <span className="block text-sm font-semibold text-[#FFFFFF] leading-tight mt-0.5 truncate">
              {currentModelLabel}
            </span>
          </div>
        </div>

        {/* Badge qualitativa de nível de risco */}
        {isHighRisk ? (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-950/35 border border-rose-500/40 text-xs font-semibold text-rose-300 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
            Alto Risco
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Baixo Risco
          </span>
        )}
      </div>

      {/* Corpo principal com destaque da predição e grade escaneável dos indicadores */}
      <div className="px-6 sm:px-8 pt-7 pb-6">
        {/* Bloco central com porcentagem ampliada e classificação explícita */}
        <div className="text-center pb-6">
          {/* Rótulo da métrica principal */}
          <span className="block text-xs uppercase tracking-wider font-semibold text-[#94A3B8] mb-2">
            Probabilidade Estimada de Evasão
          </span>

          {/* Porcentagem em destaque com dígitos tabulares */}
          <span className="block text-5xl sm:text-6xl font-bold tracking-tight tabular-nums text-[#FFFFFF] leading-none">
            {result.probabilidadeEvasao}%
          </span>

          {/* Subtítulo explícito com o veredito da classe para leitura inequívoca */}
          <p
            className={
              isHighRisk
                ? 'mt-3 text-base font-semibold text-rose-300'
                : 'mt-3 text-base font-semibold text-emerald-300'
            }
          >
            {isHighRisk
              ? 'Classificação: Evasão'
              : 'Classificação: Tendência à Formatura'}
          </p>
        </div>

        {/* Divisor horizontal sutil separando o resultado dos indicadores de entrada */}
        <div className="h-px w-full bg-[#1F2E38] mb-5" />

        {/* Subtítulo da seção de resumo dos indicadores */}
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-3">
          Indicadores Utilizados na Análise
        </span>

        {/* Primeira linha: 4 mini-cards para os indicadores demográficos e acadêmicos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {academicMetrics.map((metric) => (
            <div
              // Chave única pelo rótulo do indicador
              key={metric.label}
              // Mini-card escuro com espaçamento confortável e leitura direta
              className="rounded-xl bg-[#0D161E] border border-[#1F2E38] px-3.5 py-3 flex flex-col gap-1"
            >
              {/* Nome do indicador */}
              <span className="text-[11px] text-[#94A3B8] font-medium">
                {metric.label}
              </span>
              {/* Valor informado com alinhamento tabular */}
              <span className="text-sm text-[#FFFFFF] font-semibold tabular-nums">
                {metric.value}
              </span>
            </div>
          ))}
        </div>

        {/* Segunda linha: 3 cartões horizontais com pílula semântica para situação financeira */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
          {financialIndicators.map((indicator) => {
            // Define a classe da pílula Sim/Não conforme o tom semântico
            const pillClass =
              indicator.tone === 'positive'
                ? 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 shrink-0'
                : indicator.tone === 'negative'
                  ? 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-950/40 border border-rose-500/40 text-rose-300 shrink-0'
                  : 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#131E27] border border-[#243B48] text-[#CBD5E1] shrink-0';

            // Retorna o cartão horizontal do indicador financeiro
            return (
              <div
                // Chave única pelo rótulo do indicador
                key={indicator.label}
                // Cartão compacto alinhando rótulo à esquerda e status à direita
                className="rounded-xl bg-[#0D161E] border border-[#1F2E38] px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                {/* Rótulo do indicador financeiro */}
                <span className="text-xs text-[#CBD5E1] font-medium">
                  {indicator.label}
                </span>
                {/* Pílula colorida Sim ou Não */}
                <span className={pillClass}>{indicator.statusText}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rodapé com ações de novo experimento e reteste no algoritmo alternativo */}
      <footer className="bg-[#091016] border-t border-[#1F2E38] px-6 sm:px-8 py-4.5 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
        {/* Botão secundário para voltar ao formulário e editar manualmente */}
        <button
          // Tipo button para evitar comportamento de submit
          type="button"
          // Volta à tela do formulário
          onClick={onNewExperiment}
          // Estilização discreta alinhada ao tema escuro
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#1F2E38] bg-transparent text-[#94A3B8] hover:text-[#FFFFFF] hover:bg-[#131E27] hover:border-[#243B48] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41] transition-all text-sm font-medium cursor-pointer"
        >
          {/* Ícone de retorno */}
          <RotateCcw className="w-4 h-4" />
          {/* Rótulo do botão */}
          <span>Novo Experimento</span>
        </button>

        {/* Botão primário discreto para testar os mesmos dados no outro algoritmo */}
        <button
          // Tipo button para disparar a reexecução controlada
          type="button"
          // Mantém os 7 indicadores, troca o algoritmo e executa novamente
          onClick={onTestOtherAlgorithm}
          // Estilização discreta em Verde IFMG consistente com o botão do formulário
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E5E2A] border border-[#2F9E41]/40 hover:bg-[#257334] hover:border-[#2F9E41]/65 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41] focus-visible:ring-offset-2 focus-visible:ring-offset-[#091016] text-[#F8FAFC] font-semibold text-sm transition-all cursor-pointer shadow-sm"
        >
          {/* Ícone do algoritmo alternativo */}
          <OtherModelIcon className="w-4 h-4" />
          {/* Texto dinâmico indicando o outro modelo */}
          <span>{otherModelButtonLabel}</span>
        </button>
      </footer>
    </div>
  );
}
