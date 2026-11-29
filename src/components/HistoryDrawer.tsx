// Importa os ícones de modelo, seta, relógio, download e lixeira da biblioteca lucide-react
import {
  Activity,
  ArrowLeft,
  Clock,
  Download,
  GitBranch,
  Trash2,
} from 'lucide-react';
// Importa o tipo de cada registro armazenado no histórico da sessão
import type { HistoryEntry } from '../types/experiment';

// Define as propriedades aceitas pela tela dedicada de histórico da sessão
interface HistoryDrawerProps {
  // Lista de execuções ordenadas da mais recente para a mais antiga
  items: HistoryEntry[];
  // Callback para voltar à tela do formulário de experimento
  onBack: () => void;
  // Callback para limpar todo o histórico e remover do localStorage
  onClear: () => void;
}

// Formata o carimbo ISO para hora local compacta (ex: 18:45)
function formatHourMinute(isoTimestamp: string): string {
  // Cria o objeto Date a partir da string ISO
  const date = new Date(isoTimestamp);
  // Retorna traço caso a data seja inválida
  if (Number.isNaN(date.getTime())) return '--:--';

  // Formata apenas horas e minutos no padrão brasileiro 24h
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Escapa um campo textual para formato CSV seguro com aspas duplas quando necessário
function escapeCsvCell(value: string | number): string {
  // Converte o valor para string
  const text = String(value);
  // Envolve em aspas caso contenha vírgula, aspas ou quebra de linha
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  // Retorna o texto simples quando seguro
  return text;
}

// Gera e dispara o download do arquivo CSV com todas as colunas solicitadas
function downloadHistoryCsv(items: HistoryEntry[]): void {
  // Define o cabeçalho exato das 12 colunas do relatório
  const headers = [
    'ID',
    'Hora',
    'Algoritmo',
    'Mensalidade em dia',
    'Bolsista',
    'Dívidas',
    'Gênero',
    'Idade',
    'Disciplinas Aprovadas',
    'Nota Média',
    'Classificação',
    'Probabilidade %',
  ];

  // Converte cada entrada do histórico em uma linha CSV formatada
  const rows = items.map((item) => {
    // Desestrutura os 7 indicadores de entrada da rodada
    const {
      mensalidadeEmDia,
      isBolsista,
      possuiDividas,
      genero,
      idadeMatricula,
      disciplinasAprovadas,
      notaMedia,
    } = item.formData;

    // Monta o array de colunas na mesma ordem do cabeçalho
    const columns = [
      String(item.id).padStart(2, '0'),
      formatHourMinute(item.timestamp),
      item.algoritmo === 'decision_tree'
        ? 'Árvore de Decisão'
        : 'Regressão Logística',
      mensalidadeEmDia ? 'Sim' : 'Não',
      isBolsista ? 'Sim' : 'Não',
      possuiDividas ? 'Sim' : 'Não',
      genero === '1' ? 'Masculino' : 'Feminino',
      idadeMatricula,
      disciplinasAprovadas,
      notaMedia,
      item.classificacao === 'alto_risco'
        ? 'Risco de Evasão'
        : 'Tendência à Formatura',
      `${item.probabilidadeEvasao}%`,
    ];

    // Junta as células escapadas separadas por vírgula
    return columns.map(escapeCsvCell).join(',');
  });

  // Concatena cabeçalho e linhas com BOM UTF-8 para abrir corretamente acentos no Excel
  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
  // Cria um Blob UTF-8 com o conteúdo CSV
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  // Gera uma URL temporária de objeto para download
  const url = window.URL.createObjectURL(blob);

  // Cria um elemento âncora temporário para acionar o download
  const link = document.createElement('a');
  // Aponta para a URL do Blob
  link.href = url;
  // Define o nome exato do arquivo baixado
  link.download = 'historico-experimentos-sad.csv';
  // Anexa ao DOM, dispara o clique e remove em seguida
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Libera a URL temporária da memória
  window.URL.revokeObjectURL(url);
}

// Renderiza a tela dedicada de histórico da sessão com exportação CSV e limpeza
export function HistoryDrawer({ items, onBack, onClear }: HistoryDrawerProps) {
  // Solicita confirmação simples antes de zerar o histórico e o localStorage
  const handleConfirmClear = () => {
    // Evita ação caso a lista já esteja vazia
    if (items.length === 0) return;
    // Confirmação nativa simples com o usuário
    const confirmed = window.confirm(
      'Deseja realmente limpar todo o histórico da sessão?',
    );
    // Executa a limpeza apenas se confirmado
    if (confirmed) {
      onClear();
    }
  };

  // Indica se existem itens disponíveis para exportar ou limpar
  const hasItems = items.length > 0;

  // Renderiza a tela completa alinhada à largura do formulário e sem scroll na janela desktop
  return (
    // Container principal da tela de histórico limitado à altura útil da viewport em desktop
    <section className="w-full max-w-[1120px] mx-auto animate-enter flex flex-col lg:max-h-[calc(100dvh-104px)]">
      {/* Cabeçalho da tela com navegação de retorno, título e ações */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 shrink-0">
        {/* Agrupamento esquerdo com botão Voltar, título com contador e subtítulo */}
        <div>
          {/* Botão discreto para retornar ao formulário */}
          <button
            // Tipo button para não disparar submissão
            type="button"
            // Volta para a tela do formulário
            onClick={onBack}
            // Estilo sutil alinhado à paleta escura
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#FFFFFF] transition-colors mb-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41] rounded"
          >
            {/* Ícone de seta para a esquerda */}
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para o formulário</span>
          </button>

          {/* Linha do título com contador de registros */}
          <div className="flex items-center gap-3">
            {/* Título principal da tela */}
            <h1 className="text-xl sm:text-2xl text-[#FFFFFF] tracking-tight font-bold">
              Histórico da Sessão
            </h1>
            {/* Pill com a contagem total de itens */}
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#111920] border border-[#243B48] text-xs font-semibold tabular-nums text-emerald-300">
              {items.length}
            </span>
          </div>

          {/* Subtítulo explicativo da tela */}
          <p className="text-sm text-[#94A3B8] mt-1">
            Acompanhe, compare e exporte todas as predições executadas nesta
            sessão.
          </p>
        </div>

        {/* Agrupamento direito com os dois botões compactos: Exportar CSV e Limpar */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Botão Exportar CSV */}
          <button
            // Tipo button
            type="button"
            // Desabilita quando não há registros
            disabled={!hasItems}
            // Gera e baixa o arquivo CSV
            onClick={() => downloadHistoryCsv(items)}
            // Destaque discreto em verde esmeralda quando habilitado
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#2F9E41]/40 bg-[#1E5E2A] hover:bg-[#257334] hover:border-[#2F9E41]/65 text-xs sm:text-sm font-semibold text-[#F8FAFC] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41]"
          >
            {/* Ícone de download */}
            <Download className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>

          {/* Botão Limpar com hover vermelho destrutivo */}
          <button
            // Tipo button
            type="button"
            // Desabilita quando não há registros
            disabled={!hasItems}
            // Pede confirmação simples antes de limpar
            onClick={handleConfirmClear}
            // Estilo neutro em repouso e alerta rose no hover
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#1F2E38] bg-[#111920] text-xs sm:text-sm font-medium text-[#94A3B8] hover:text-rose-400 hover:bg-rose-950/35 hover:border-rose-500/55 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {/* Ícone de lixeira */}
            <Trash2 className="w-4 h-4" />
            <span>Limpar</span>
          </button>
        </div>
      </header>

      {/* Cartão principal contendo o estado vazio ou a grade rolável de registros */}
      <div className="bg-[#111920] rounded-2xl border-[1.5px] border-[#1F2E38] shadow-[0_4px_30px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col min-h-0 flex-1">
        {!hasItems ? (
          /* Estado vazio centralizado */
          <div className="py-16 px-6 flex flex-col items-center justify-center text-center">
            {/* Ícone discreto em moldura escura */}
            <div className="w-12 h-12 rounded-xl bg-[#0D161E] border border-[#1F2E38] flex items-center justify-center text-[#64748B] mb-3.5">
              <Clock className="w-5 h-5" />
            </div>
            {/* Mensagem simples de estado vazio */}
            <p className="text-sm text-[#94A3B8] mb-5">
              Nenhuma predição executada nesta sessão.
            </p>
            {/* Botão discreto para iniciar o primeiro experimento */}
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1E5E2A] border border-[#2F9E41]/40 hover:bg-[#257334] hover:border-[#2F9E41]/65 text-xs sm:text-sm font-semibold text-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41]"
            >
              <span>Executar Novo Experimento</span>
            </button>
          </div>
        ) : (
          /* Área interna rolável exibindo os cards em inline list com 2 faixas limpas */
          <div className="overflow-y-auto p-5 sm:p-6">
            <ul className="flex flex-col gap-3">
              {items.map((item) => {
                // Verifica se o algoritmo utilizado foi Árvore de Decisão
                const isDecisionTree = item.algoritmo === 'decision_tree';
                // Verifica se o item representa alto risco de evasão
                const isHighRisk = item.classificacao === 'alto_risco';
                // Define o ícone correspondente ao modelo executado
                const ModelIcon = isDecisionTree ? GitBranch : Activity;
                // Desestrutura os 7 dados de entrada para a grade tabular inferior
                const {
                  idadeMatricula,
                  genero,
                  notaMedia,
                  disciplinasAprovadas,
                  mensalidadeEmDia,
                  isBolsista,
                  possuiDividas,
                } = item.formData;

                // Define as 7 colunas alinhadas na mesma ordem para comparação vertical direta
                const studentColumns: Array<{
                  // Rótulo curto da coluna
                  label: string;
                  // Valor exibido abaixo do rótulo
                  value: string;
                  // Cor de destaque semântico do valor
                  valueClass: string;
                }> = [
                    {
                      label: 'Idade',
                      value: `${idadeMatricula} anos`,
                      valueClass: 'text-[#E2E8F0]',
                    },
                    {
                      label: 'Gênero',
                      value: genero === '1' ? 'Masculino' : 'Feminino',
                      valueClass: 'text-[#E2E8F0]',
                    },
                    {
                      label: 'Nota média',
                      value: `${notaMedia} / 20`,
                      valueClass: 'text-[#E2E8F0]',
                    },
                    {
                      label: 'Aprovadas',
                      value: `${disciplinasAprovadas}`,
                      valueClass: 'text-[#E2E8F0]',
                    },
                    {
                      label: 'Mensalidade',
                      value: mensalidadeEmDia ? 'Sim' : 'Não',
                      valueClass: mensalidadeEmDia
                        ? 'text-emerald-400'
                        : 'text-rose-400',
                    },
                    {
                      label: 'Bolsista',
                      value: isBolsista ? 'Sim' : 'Não',
                      valueClass: isBolsista
                        ? 'text-emerald-400'
                        : 'text-[#94A3B8]',
                    },
                    {
                      label: 'Dívidas',
                      value: possuiDividas ? 'Sim' : 'Não',
                      valueClass: possuiDividas
                        ? 'text-rose-400'
                        : 'text-emerald-400',
                    },
                  ];

                // Renderiza o card em 2 faixas sem caixas aninhadas e com filete lateral semântico
                return (
                  <li
                    // Chave única pelo ID sequencial da rodada
                    key={item.id}
                    // Moldura limpa com transição apenas na cor da borda
                    className="relative rounded-xl bg-[#0D161E] border border-[#1F2E38] hover:border-[#243B48] overflow-hidden transition-colors"
                  >
                    {/* Filete vertical esquerdo indicando rapidamente o veredito do card */}
                    <span
                      aria-hidden="true"
                      className={
                        isHighRisk
                          ? 'absolute inset-y-0 left-0 w-[3px] bg-rose-500/80'
                          : 'absolute inset-y-0 left-0 w-[3px] bg-emerald-500/80'
                      }
                    />

                    {/* Faixa superior: identificação + modelo à esquerda e veredito + probabilidade à direita */}
                    <div className="pl-5 pr-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                      {/* Metadados da rodada em leitura contínua sem caixas extras */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold tabular-nums text-[#64748B]">
                          {`#${String(item.id).padStart(2, '0')}`}
                        </span>
                        <span aria-hidden="true" className="text-[#475569]">
                          ·
                        </span>
                        <span className="tabular-nums text-[#94A3B8]">
                          {formatHourMinute(item.timestamp)}
                        </span>
                        <span aria-hidden="true" className="text-[#475569]">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFFFFF]">
                          <ModelIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>
                            {isDecisionTree
                              ? 'Árvore de Decisão'
                              : 'Regressão Logística'}
                          </span>
                        </span>
                      </div>

                      {/* Saída do modelo: badge de veredito ao lado da probabilidade */}
                      <div className="flex items-center gap-3">
                        {isHighRisk ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-950/40 border border-rose-500/40 text-xs font-semibold text-rose-300">
                            Risco de Evasão
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-300">
                            Tendência à Formatura
                          </span>
                        )}

                        <span className="text-xl font-bold tracking-tight tabular-nums text-[#FFFFFF]">
                          {item.probabilidadeEvasao}%
                        </span>
                      </div>
                    </div>

                    {/* Faixa inferior: grade tabular silenciosa alinhando os 7 indicadores sem bordas internas */}
                    <div className="pl-5 pr-5 py-3 bg-[#091016]/70 border-t border-[#1F2E38]/80 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-x-4 gap-y-2.5">
                      {studentColumns.map((column) => (
                        <div key={column.label} className="min-w-0">
                          {/* Rótulo discreto da coluna */}
                          <span className="block text-[10px] font-medium uppercase tracking-wider text-[#64748B] truncate">
                            {column.label}
                          </span>
                          {/* Valor alinhado com dígitos tabulares */}
                          <span
                            className={`block text-xs font-semibold tabular-nums mt-0.5 truncate ${column.valueClass}`}
                          >
                            {column.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
