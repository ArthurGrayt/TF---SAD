// Importa o ícone de marcação usado nos checkboxes financeiros
import { Check } from 'lucide-react';
// Importa o tipo de gênero definido para o formulário
import type { GenderValue } from '../types/experiment';
// Importa o componente customizado de seletor numérico com botões de incremento e decremento
import { NumberStepperInput } from './NumberStepperInput';

// Opções de gênero exibidas no toggle segmentado mantendo a codificação do modelo
const GENDER_OPTIONS: Array<{ value: GenderValue; label: string }> = [
  // Opção Masculino conforme codificação 1
  { value: '1', label: 'Masculino' },
  // Opção Feminino conforme codificação 0
  { value: '0', label: 'Feminino' },
];

// Define as propriedades aceitas pelo componente de perfil e situação financeira
interface FinancialProfileSectionProps {
  // Indica se a mensalidade está em dia
  mensalidadeEmDia: boolean;
  // Indica se o estudante é bolsista
  isBolsista: boolean;
  // Indica se o estudante possui dívidas
  possuiDividas: boolean;
  // Valor selecionado para o gênero
  genero: GenderValue;
  // Idade informada na matrícula
  idadeMatricula: number;
  // Callback para alternar o estado da mensalidade em dia
  onToggleMensalidade: () => void;
  // Callback para alternar o estado de bolsista
  onToggleBolsista: () => void;
  // Callback para alternar o estado de dívidas
  onToggleDividas: () => void;
  // Callback para atualizar o gênero selecionado
  onChangeGenero: (value: GenderValue) => void;
  // Callback para atualizar a idade na matrícula
  onChangeIdade: (value: number) => void;
}

// Componente auxiliar interno para renderizar cada cartão com checkbox de forma uniforme
interface CheckboxCardProps {
  // Texto descritivo exibido ao lado do checkbox
  label: string;
  // Estado booleano atual do checkbox
  checked: boolean;
  // Define se o estado marcado deve usar cor de alerta (caso de dívidas)
  variant?: 'positive' | 'danger';
  // Função executada ao alternar o checkbox
  onToggle: () => void;
}

// Renderiza um cartão clicável compacto com checkbox acessível e rótulo em linha única
function CheckboxCard({
  label,
  checked,
  variant = 'positive',
  onToggle,
}: CheckboxCardProps) {
  // Define a classe neutra do cartão mantendo a borda padrão e exibindo anel apenas no foco por teclado
  const cardClass =
    'flex sm:flex-auto items-center gap-2.5 px-3 py-3 rounded-xl bg-[#0D161E] border-[1.5px] border-[#243B48] hover:border-[#1F2E38] transition-all duration-150 cursor-pointer select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#2F9E41]';

  // Define o estilo da caixinha visual do checkbox conforme o estado e a variante
  const checkboxClass = !checked
    ? 'w-[18px] h-[18px] shrink-0 rounded-[5px] border-[1.5px] flex items-center justify-center transition-all duration-150 bg-[#111920] border-[#243B48]'
    : variant === 'danger'
      ? 'w-[18px] h-[18px] shrink-0 rounded-[5px] border-[1.5px] flex items-center justify-center transition-all duration-150 bg-rose-500 border-rose-500 text-[#FFFFFF] shadow-[0_0_8px_rgba(244,63,94,0.45)]'
      : 'w-[18px] h-[18px] shrink-0 rounded-[5px] border-[1.5px] flex items-center justify-center transition-all duration-150 bg-[#278537] border-[#2F9E41] text-[#FFFFFF]';

  // Retorna o cartão interativo completo usando label nativo para acessibilidade
  return (
    // Label clicável que vincula automaticamente o clique ao input checkbox
    <label className={cardClass}>
      {/* Input checkbox nativo oculto visualmente mantendo foco e navegação por teclado */}
      <input
        // Tipo checkbox para marcação booleana
        type="checkbox"
        // Estado controlado de marcação
        checked={checked}
        // Dispara a alternância ao clicar ou pressionar espaço
        onChange={onToggle}
        // Oculta visualmente preservando acessibilidade para leitores de tela
        className="sr-only"
      />

      {/* Caixinha visual customizada do checkbox */}
      <span aria-hidden="true" className={checkboxClass}>
        {/* Exibe o ícone de check apenas quando marcado */}
        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </span>

      {/* Rótulo da opção financeira em linha única sem quebra */}
      <span className="text-sm text-[#FFFFFF] font-medium whitespace-nowrap">
        {label}
      </span>
    </label>
  );
}

// Componente responsável pelo Bloco 2: Perfil e Situação Financeira
export function FinancialProfileSection({
  mensalidadeEmDia,
  isBolsista,
  possuiDividas,
  genero,
  idadeMatricula,
  onToggleMensalidade,
  onToggleBolsista,
  onToggleDividas,
  onChangeGenero,
  onChangeIdade,
}: FinancialProfileSectionProps) {
  // Retorna a seção com os três toggles financeiros e os dois campos demográficos
  return (
    // Seção do segundo bloco do formulário
    <section>
      {/* Título do bloco em caixa alta e cor secundária */}
      <span className="block text-xs font-semibold tracking-wider uppercase text-[#94A3B8] mb-4">
        2. Perfil e Situação Financeira
      </span>

      {/* Container flexível proporcional com os três checkboxes de situação financeira */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-6">
        {/* Checkbox de mensalidade em dia */}
        <CheckboxCard
          label="Mensalidade em dia"
          checked={mensalidadeEmDia}
          onToggle={onToggleMensalidade}
        />

        {/* Checkbox de condição de bolsista */}
        <CheckboxCard
          label="É bolsista"
          checked={isBolsista}
          onToggle={onToggleBolsista}
        />

        {/* Checkbox de existência de dívidas com variante de alerta */}
        <CheckboxCard
          label="Possui dívidas"
          checked={possuiDividas}
          variant="danger"
          onToggle={onToggleDividas}
        />
      </div>

      {/* Grade com os campos demográficos: Gênero e Idade na matrícula */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Campo de seleção de Gênero em formato toggle segmentado */}
        <div className="flex flex-col">
          {/* Rótulo associado ao grupo de opções de gênero */}
          <span
            id="label-genero"
            className="text-sm text-[#FFFFFF] font-medium mb-2"
          >
            Gênero
          </span>

          {/* Grupo segmentado com duas opções de seleção exclusiva */}
          <div
            // ID preservado para referência do campo de gênero
            id="campo-genero"
            // Papel ARIA de grupo de seleção única
            role="radiogroup"
            // Vincula o grupo ao rótulo acima para leitores de tela
            aria-labelledby="label-genero"
            // Grade em duas colunas iguais alinhada à altura do input de idade
            className="grid grid-cols-2 p-1 rounded-lg bg-[#0D161E] border-[1.5px] border-[#243B48] gap-1"
          >
            {/* Renderiza cada opção de gênero como botão segmentado */}
            {GENDER_OPTIONS.map((option) => {
              // Verifica se esta opção corresponde ao gênero selecionado
              const isSelected = genero === option.value;

              // Retorna o botão da opção com destaque visual quando ativo
              return (
                <button
                  // Chave única baseada no valor da opção
                  key={option.value}
                  // Tipo button para não submeter o formulário
                  type="button"
                  // Papel ARIA de botão de rádio dentro do grupo
                  role="radio"
                  // Informa o estado de seleção para acessibilidade
                  aria-checked={isSelected}
                  // Atualiza o gênero selecionado ao clicar
                  onClick={() => onChangeGenero(option.value)}
                  // Estiliza o segmento ativo em verde IFMG e o inativo em cinza discreto
                  className={
                    isSelected
                      ? 'py-1.5 px-3 rounded-md text-sm font-semibold bg-[#278537] text-[#FFFFFF] shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41]'
                      : 'py-1.5 px-3 rounded-md text-sm font-medium text-[#94A3B8] hover:text-[#FFFFFF] hover:bg-[#131E27] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F9E41]'
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Campo numérico de Idade na matrícula */}
        <div className="flex flex-col">
          {/* Rótulo associado ao input de idade */}
          <label
            htmlFor="campo-idade"
            className="text-sm text-[#FFFFFF] font-medium mb-2"
          >
            Idade na matrícula
          </label>

          {/* Seletor numérico controlado para a idade na matrícula com sufixo 'anos' */}
          <NumberStepperInput
            // ID vinculado ao label
            id="campo-idade"
            // Nome do campo no formulário
            name="idade_matricula"
            // Valor controlado atual
            value={idadeMatricula}
            // Idade mínima permitida
            min={16}
            // Idade máxima permitida
            max={80}
            // Passo unitário de 1 ano
            step={1}
            // Sufixo fixo indicando a unidade em anos
            suffix="anos"
            // Descrição acessível para os botões do seletor
            ariaLabel="idade na matrícula"
            // Atualiza o estado com o novo valor numérico
            onChange={onChangeIdade}
          />
        </div>
      </div>
    </section>
  );
}
