// Importa os ícones de ramificação e atividade da biblioteca lucide-react
import { Activity, GitBranch } from 'lucide-react';
// Importa o tipo que representa os algoritmos disponíveis
import type { AlgorithmType } from '../types/experiment';

// Define as propriedades recebidas pelo seletor de algoritmos
interface AlgorithmSelectorProps {
  // Algoritmo atualmente selecionado no estado do formulário
  value: AlgorithmType;
  // Função de callback disparada quando o usuário seleciona outro algoritmo
  onChange: (value: AlgorithmType) => void;
}

// Estrutura de configuração para renderizar os cartões de algoritmo de forma uniforme
const ALGORITHM_OPTIONS: Array<{
  // Identificador único do algoritmo
  id: AlgorithmType;
  // Título exibido no cartão
  title: string;
  // Subtítulo descritivo do funcionamento do modelo
  description: string;
  // Componente de ícone associado ao algoritmo
  Icon: typeof GitBranch;
}> = [
  {
    // Opção de Árvore de Decisão
    id: 'decision_tree',
    // Nome em português do algoritmo
    title: 'Árvore de Decisão',
    // Descrição curta do método
    description: 'Classificação por regras de decisão',
    // Ícone de ramificação representando nós de decisão
    Icon: GitBranch,
  },
  {
    // Opção de Regressão Logística
    id: 'logistic_regression',
    // Nome em português do algoritmo
    title: 'Regressão Logística',
    // Descrição curta do método
    description: 'Probabilidade por pesos lineares',
    // Ícone de onda representando curva logística
    Icon: Activity,
  },
];

// Componente responsável pela seleção do motor preditivo (Bloco 1)
export function AlgorithmSelector({ value, onChange }: AlgorithmSelectorProps) {
  // Retorna a seção com título e grupo de cartões horizontais compactos
  return (
    // Seção do primeiro bloco do formulário
    <section>
      {/* Rótulo de seção em caixa alta e espaçamento entre letras */}
      <span className="block text-xs font-semibold tracking-wider uppercase text-[#94A3B8] mb-3.5">
        1. Escolha o Algoritmo
      </span>

      {/* Grade responsiva de 1 coluna no mobile e 2 colunas a partir de sm */}
      <div
        // Papel ARIA de grupo de botões de rádio para acessibilidade
        role="radiogroup"
        // Rótulo acessível descrevendo o propósito do grupo
        aria-label="Selecione o Algoritmo Preditivo"
        // Layout em grid com espaçamento de 14px
        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
      >
        {/* Itera sobre as opções configuradas para renderizar cada cartão */}
        {ALGORITHM_OPTIONS.map(({ id, title, description, Icon }) => {
          // Verifica se esta opção é a atualmente selecionada
          const isSelected = value === id;
          // Define o sufixo dos IDs acessíveis para vincular label e descrição
          const idSuffix = id === 'decision_tree' ? 'dt' : 'lr';

          // Retorna o label clicável em arranjo horizontal compacto (ícone | textos | radio)
          return (
            // Label que envolve o input radio oculto e o visual do cartão
            <label
              // Chave única exigida pelo React em listas
              key={id}
              // Aplica classes condicionais e elevação discreta no hover para cards inativos
              className={
                isSelected
                  ? 'relative flex items-center gap-3.5 p-4 rounded-xl bg-[#0D161E] border border-[#2F9E41]/45 cursor-pointer transition-all duration-150 select-none focus-within:ring-2 focus-within:ring-[#2F9E41]'
                  : 'relative flex items-center gap-3.5 p-4 rounded-xl bg-[#131E27] border-[1.5px] border-[#1F2E38] hover:border-[#243B48] hover:bg-[#17242E] hover:-translate-y-0.5 cursor-pointer transition-all duration-150 select-none focus-within:ring-2 focus-within:ring-[#2F9E41]'
              }
            >
              {/* Input radio nativo visualmente oculto mantendo acessibilidade */}
              <input
                // Tipo radio para seleção exclusiva
                type="radio"
                // Nome compartilhado do grupo de rádio
                name="algoritmo"
                // Valor submetido pelo campo
                value={id}
                // Estado controlado de marcação
                checked={isSelected}
                // Atualiza o algoritmo selecionado ao interagir
                onChange={() => onChange(id)}
                // Vincula título e descrição para leitores de tela
                aria-labelledby={`label-${idSuffix} desc-${idSuffix}`}
                // Oculta visualmente mantendo foco e navegação por teclado
                className="sr-only"
              />

              {/* Caixa do ícone à esquerda com largura fixa (shrink-0) */}
              <div
                className={
                  isSelected
                    ? 'w-9 h-9 shrink-0 rounded-lg bg-[#111920] border border-[#243B48] flex items-center justify-center text-[#2F9E41]'
                    : 'w-9 h-9 shrink-0 rounded-lg bg-[#0D161E] border border-[#1F2E38] flex items-center justify-center text-[#94A3B8]'
                }
              >
                {/* Renderiza o ícone do algoritmo */}
                <Icon className="w-5 h-5" />
              </div>

              {/* Bloco central com título e descrição empilhados */}
              <div className="min-w-0 flex-1 flex flex-col">
                {/* Título do algoritmo */}
                <span
                  // ID usado pelo aria-labelledby
                  id={`label-${idSuffix}`}
                  // Destaca o texto em branco quando selecionado
                  className={
                    isSelected
                      ? 'text-sm sm:text-base text-[#FFFFFF] font-semibold leading-tight'
                      : 'text-sm sm:text-base text-[#94A3B8] font-medium leading-tight'
                  }
                >
                  {title}
                </span>

                {/* Descrição complementar do algoritmo */}
                <span
                  // ID usado pelo aria-labelledby
                  id={`desc-${idSuffix}`}
                  // Ajusta a opacidade da descrição conforme seleção
                  className={
                    isSelected
                      ? 'text-xs sm:text-sm text-[#94A3B8] mt-0.5'
                      : 'text-xs sm:text-sm text-[#94A3B8]/70 mt-0.5'
                  }
                >
                  {description}
                </span>
              </div>

              {/* Círculo indicador do estado de seleção à direita */}
              <div
                className={
                  isSelected
                    ? 'w-5 h-5 shrink-0 rounded-full border border-[#2F9E41]/60 flex items-center justify-center'
                    : 'w-5 h-5 shrink-0 rounded-full border-2 border-[#243B48] flex items-center justify-center'
                }
              >
                {/* Ponto central preenchido quando selecionado */}
                <span
                  className={
                    isSelected
                      ? 'w-2 h-2 rounded-full bg-[#2F9E41]'
                      : 'w-2 h-2 rounded-full bg-transparent'
                  }
                />
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
}
