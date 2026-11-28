// Importa os ícones de capelo e relógio da biblioteca lucide-react
import { Clock, GraduationCap } from 'lucide-react';

// Define a interface de propriedades esperadas pelo componente Navbar
interface NavbarProps {
  // Quantidade de experimentos concluídos para exibir no botão do histórico
  historyCount: number;
  // Indica se a tela de histórico está ativa para destacar o botão no cabeçalho
  isHistoryActive?: boolean;
  // Callback disparado ao clicar no botão Histórico para abrir a tela de histórico
  onOpenHistory: () => void;
}

// Componente da barra de navegação superior compacta e alinhada às bordas do conteúdo
export function Navbar({
  historyCount,
  isHistoryActive = false,
  onOpenHistory,
}: NavbarProps) {
  // Retorna a estrutura semântica do cabeçalho global
  return (
    // Cabeçalho sticky no topo com altura fixa garantida pelo shrink-0
    <header className="shrink-0 sticky top-0 w-full z-50 bg-[#0A0F14]/90 backdrop-blur-md border-b border-[#1F2E38]">
      {/* Container centralizado em 1120px com altura compacta de 56px (h-14) */}
      <div className="h-14 w-full max-w-[1120px] mx-auto px-6 sm:px-8 flex items-center justify-between">
        {/* Agrupamento esquerdo com logotipo, título da aplicação e tag do dataset */}
        <div className="flex items-center gap-3">
          {/* Caixa quadrada compacta do ícone institucional com destaque em verde IFMG */}
          <div className="w-9 h-9 rounded-lg bg-[#111920] border border-[#243B48] flex items-center justify-center text-[#2F9E41]">
            {/* Renderiza o ícone acadêmico de graduação */}
            <GraduationCap className="w-5 h-5" />
          </div>
          {/* Agrupamento de texto do título principal e badge informativa */}
          <div className="flex items-center gap-3">
            {/* Nome principal do sistema com tipografia forte e tracking ajustado */}
            <span className="text-lg font-bold text-[#FFFFFF] tracking-tight">
              Radar de Evasão
            </span>
            {/* Etiqueta indicando o contexto SAD e a base de dados UCI */}
           
          </div>
        </div>

        {/* Agrupamento direito com o botão de acesso ao histórico de experimentos */}
        <div className="flex items-center gap-3">
          {/* Botão discreto de histórico com contador e estado ativo para a tela de histórico */}
          <button
            // Define o tipo button para não submeter formulários acidentalmente
            type="button"
            // Informa leitores de tela quando a página de histórico está ativa
            aria-current={isHistoryActive ? 'page' : undefined}
            // Alterna para a tela de histórico ou retorna ao formulário
            onClick={onOpenHistory}
            // Estilização com borda refinada no hover e paleta esmeralda coesa quando ativo
            className={
              isHistoryActive
                ? 'group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400/55 shadow-[inset_0_1px_0_rgba(16,185,129,0.18)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41] transition-[background-color,border-color,color,transform] duration-150 text-sm font-semibold cursor-pointer'
                : 'group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#1F2E38] bg-[#0D161E] text-[#94A3B8] hover:bg-[#131E27] hover:border-emerald-500/35 hover:text-emerald-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41] transition-[background-color,border-color,color,transform] duration-150 text-sm font-medium cursor-pointer'
            }
          >
            {/* Ícone de relógio com transição suave para verde esmeralda no hover e estado ativo */}
            <Clock
              className={
                isHistoryActive
                  ? 'w-4 h-4 text-emerald-400 transition-colors duration-150'
                  : 'w-4 h-4 text-[#64748B] group-hover:text-emerald-400 transition-colors duration-150'
              }
            />
            {/* Rótulo textual com contador harmonizado na mesma família cromática */}
            <span className="tabular-nums">
              Histórico{' '}
              <span
                className={
                  isHistoryActive
                    ? 'text-emerald-200/90'
                    : 'text-[#64748B] group-hover:text-emerald-300/80 transition-colors duration-150'
                }
              >
                {`(${historyCount})`}
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
