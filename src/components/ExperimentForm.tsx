// Importa o hook de estado do React
import { useState } from 'react';
// Importa os ícones de alerta e reinício da biblioteca lucide-react
import { AlertTriangle, RotateCcw } from 'lucide-react';
// Importa os tipos e os valores iniciais padrão do experimento
import {
  DEFAULT_EXPERIMENT_DATA,
  type ExperimentFormData,
} from '../types/experiment';
// Importa o componente do Bloco 1 (Seleção de Algoritmo)
import { AlgorithmSelector } from './AlgorithmSelector';
// Importa o componente do Bloco 2 (Perfil e Situação Financeira)
import { FinancialProfileSection } from './FinancialProfileSection';
// Importa o componente do Bloco 3 (Desempenho no 1º Semestre)
import { PerformanceSection } from './PerformanceSection';

// Define as propriedades esperadas pelo formulário principal de experimento
interface ExperimentFormProps {
  // Valores iniciais do formulário (permite preservar preenchimento após erro de rede)
  initialData?: ExperimentFormData;
  // Callback chamado ao submeter o formulário para iniciar o carregamento e a predição
  onSubmitExperiment: (data: ExperimentFormData) => void;
  // Mensagem de erro opcional exibida no topo do card caso a chamada à API falhe
  errorMessage?: string | null;
}

// Componente principal que orquestra o formulário em grid balanceado sem scroll em desktop
export function ExperimentForm({
  initialData = DEFAULT_EXPERIMENT_DATA,
  onSubmitExperiment,
  errorMessage = null,
}: ExperimentFormProps) {
  // Estado completo com os campos do formulário preservando eventual preenchimento anterior
  const [formData, setFormData] = useState<ExperimentFormData>(initialData);

  // Restaura todos os campos do formulário para os valores iniciais padrão
  const handleReset = () => {
    // Reinicia o objeto de dados com uma cópia do padrão inicial
    setFormData({ ...DEFAULT_EXPERIMENT_DATA });
  };

  // Envia os dados atuais do formulário para o fluxo assíncrono de predição
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // Previne o recarregamento padrão da página ao submeter o formulário
    event.preventDefault();
    // Dispara a execução da predição no componente raiz com cópia dos dados atuais
    onSubmitExperiment({ ...formData });
  };

  // Renderiza o cabeçalho compacto e o cartão em duas faixas com largura alinhada (1120px)
  return (
    // Container centralizado em 1120px com animação sutil de entrada única
    <div className="w-full max-w-[1120px] mx-auto animate-enter">
      {/* Cabeçalho textual compacto do experimento */}
      <header className="mb-5">
        {/* Título principal da página */}
        <h1 className="text-xl sm:text-2xl text-[#FFFFFF] tracking-tight font-bold">
          Novo Experimento Preditivo
        </h1>
        {/* Subtítulo explicativo da tarefa */}
        <p className="text-sm text-[#94A3B8] mt-1">
          Configure o modelo e informe os indicadores do estudante para executar a
          análise.
        </p>
      </header>

      {/* Cartão principal com borda sutil, cantos arredondados e sombra profunda */}
      <div className="bg-[#111920] rounded-2xl border-[1.5px] border-[#1F2E38] overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        {/* Formulário estruturado em coluna */}
        <form className="flex flex-col" onSubmit={handleSubmit}>
          {/* Alerta discreto em vermelho no topo do card caso ocorra erro de conexão ou API */}
          {errorMessage && (
            <div
              role="alert"
              className="mx-5 sm:mx-6 mt-5 px-4 py-2.5 rounded-xl bg-rose-950/35 border border-rose-500/40 flex items-center gap-2.5 text-xs sm:text-sm text-rose-300"
            >
              {/* Ícone discreto de alerta */}
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              {/* Mensagem explicando a falha de conexão ou erro da API */}
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Faixa superior dedicada à seleção do algoritmo em largura total */}
          <div className="px-5 py-5 sm:px-6 sm:py-5">
            {/* Bloco 1: Seleção do algoritmo preditivo */}
            <AlgorithmSelector
              value={formData.algoritmo}
              onChange={(algoritmo) =>
                setFormData((prev) => ({ ...prev, algoritmo }))
              }
            />
          </div>

          {/* Linha divisória horizontal sutil separando as duas faixas do card */}
          <div className="h-px w-full bg-[#1F2E38]" />

          {/* Faixa inferior dividida em 12 colunas no desktop (7 à esquerda + 5 à direita) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-[#1F2E38]">
            {/* Coluna esquerda (7/12): Perfil demográfico e situação financeira */}
            <div className="lg:col-span-7 p-5 sm:px-6 sm:py-6">
              {/* Bloco 2: Toggles financeiros, gênero e idade na matrícula */}
              <FinancialProfileSection
                mensalidadeEmDia={formData.mensalidadeEmDia}
                isBolsista={formData.isBolsista}
                possuiDividas={formData.possuiDividas}
                genero={formData.genero}
                idadeMatricula={formData.idadeMatricula}
                onToggleMensalidade={() =>
                  setFormData((prev) => ({
                    ...prev,
                    mensalidadeEmDia: !prev.mensalidadeEmDia,
                  }))
                }
                onToggleBolsista={() =>
                  setFormData((prev) => ({
                    ...prev,
                    isBolsista: !prev.isBolsista,
                  }))
                }
                onToggleDividas={() =>
                  setFormData((prev) => ({
                    ...prev,
                    possuiDividas: !prev.possuiDividas,
                  }))
                }
                onChangeGenero={(genero) =>
                  setFormData((prev) => ({ ...prev, genero }))
                }
                onChangeIdade={(idadeMatricula) =>
                  setFormData((prev) => ({ ...prev, idadeMatricula }))
                }
              />
            </div>

            {/* Coluna direita (5/12): Desempenho acadêmico no 1º semestre */}
            <div className="lg:col-span-5 p-5 sm:px-6 sm:py-6 border-t lg:border-t-0 border-[#1F2E38]">
              {/* Bloco 3: Disciplinas aprovadas e nota média */}
              <PerformanceSection
                disciplinasAprovadas={formData.disciplinasAprovadas}
                notaMedia={formData.notaMedia}
                onChangeDisciplinas={(disciplinasAprovadas) =>
                  setFormData((prev) => ({ ...prev, disciplinasAprovadas }))
                }
                onChangeNotaMedia={(notaMedia) =>
                  setFormData((prev) => ({ ...prev, notaMedia }))
                }
              />
            </div>
          </div>

          {/* Rodapé compacto do cartão com ações de limpar e executar predição */}
          <footer className="bg-[#091016] border-t border-[#1F2E38] px-5 sm:px-6 py-4 rounded-b-2xl flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            {/* Botão secundário para restaurar os valores padrão com destaque destrutivo no hover */}
            <button
              // Tipo button para não disparar o submit
              type="button"
              // Chama a função de reset dos campos
              onClick={handleReset}
              // Estilização discreta em repouso e alerta vermelho no hover para indicar ação destrutiva
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#1F2E38] bg-transparent text-[#94A3B8] hover:text-rose-400 hover:bg-rose-950/35 hover:border-rose-500/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-all text-sm font-medium cursor-pointer"
            >
              {/* Ícone de reiniciar campos */}
              <RotateCcw className="w-[18px] h-[18px]" />
              {/* Rótulo do botão */}
              <span>Limpar campos</span>
            </button>

            {/* Botão primário de ação principal para executar a predição */}
            <button
              // Tipo submit para acionar o envio do formulário
              type="submit"
              // Destaque primário discreto em verde escuro sem brilho excessivo
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#1E5E2A] border border-[#2F9E41]/40 hover:bg-[#257334] hover:border-[#2F9E41]/65 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41] focus-visible:ring-offset-2 focus-visible:ring-offset-[#091016] text-[#F8FAFC] font-semibold text-sm transition-all cursor-pointer shadow-sm"
            >
              {/* Texto padrão da ação principal */}
              <span>Executar Predição</span>
              {/* Seta direcional branca com deslocamento sutil no hover */}
              <span className="text-base leading-none font-bold text-[#FFFFFF] transition-transform duration-150 group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
