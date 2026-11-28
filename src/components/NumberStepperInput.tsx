// Importa os hooks de estado e efeito do React
import { useEffect, useState } from 'react';
// Importa os ícones de menos e mais para os botões do seletor numérico
import { Minus, Plus } from 'lucide-react';

// Define as propriedades aceitas pelo seletor numérico customizado
interface NumberStepperInputProps {
  // Identificador do input para associação com o label
  id: string;
  // Nome do campo no formulário
  name: string;
  // Valor numérico controlado atual
  value: number;
  // Valor mínimo permitido
  min: number;
  // Valor máximo permitido
  max: number;
  // Incremento ou decremento aplicado por clique (padrão 1)
  step?: number;
  // Texto opcional exibido como unidade à direita do valor (ex: 'anos', '/ 20')
  suffix?: string;
  // Descrição do campo usada nos rótulos acessíveis dos botões
  ariaLabel: string;
  // Callback chamado sempre que o valor numérico for alterado
  onChange: (value: number) => void;
}

// Renderiza um campo numérico com botões integrados de diminuir e aumentar
export function NumberStepperInput({
  id,
  name,
  value,
  min,
  max,
  step = 1,
  suffix,
  ariaLabel,
  onChange,
}: NumberStepperInputProps) {
  // Mantém o texto digitado localmente para permitir edição fluida de decimais
  const [inputText, setInputText] = useState<string>(String(value));

  // Calcula a quantidade de casas decimais do step para evitar imprecisão de ponto flutuante
  const stepString = String(step);
  // Obtém o número de casas após o ponto decimal (0 para inteiros)
  const decimals = stepString.includes('.') ? stepString.split('.')[1].length : 0;

  // Sincroniza o texto exibido quando o valor externo muda (ex: ao limpar campos)
  useEffect(() => {
    // Atualiza o texto apenas se o valor numérico atual divergir da prop recebida
    if (Number(inputText) !== value) {
      // Reflete o novo valor externo no input
      setInputText(String(value));
    }
  }, [value, inputText]);

  // Limita o valor ao intervalo [min, max] e arredonda conforme as casas do step
  const clampAndRound = (rawValue: number): number => {
    // Restringe o número entre os limites mínimo e máximo
    const clamped = Math.min(max, Math.max(min, rawValue));
    // Arredonda para a precisão do step evitando resíduos binários
    return Number(clamped.toFixed(decimals));
  };

  // Incrementa ou decrementa o valor atual pelos botões laterais
  const handleStep = (direction: -1 | 1) => {
    // Calcula o próximo valor respeitando os limites e a precisão
    const nextValue = clampAndRound(value + direction * step);
    // Notifica o componente pai com o novo número
    onChange(nextValue);
    // Atualiza o texto exibido imediatamente
    setInputText(String(nextValue));
  };

  // Atualiza o texto local e propaga alterações válidas durante a digitação
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Captura o conteúdo digitado no input
    const nextText = event.target.value;
    // Atualiza o texto visível mesmo durante digitação parcial
    setInputText(nextText);

    // Interrompe a propagação se o campo estiver temporariamente vazio
    if (nextText.trim() === '') return;

    // Converte o texto para número
    const parsed = Number(nextText);
    // Propaga o valor apenas quando for um número finito válido
    if (Number.isFinite(parsed)) {
      // Atualiza o estado no formulário pai
      onChange(parsed);
    }
  };

  // Garante um valor válido dentro do intervalo ao sair do campo
  const handleBlur = () => {
    // Converte o texto atual para número
    const parsed = Number(inputText);
    // Restaura o valor atual caso o campo tenha ficado vazio ou inválido
    if (inputText.trim() === '' || !Number.isFinite(parsed)) {
      // Reverte o texto para o último valor válido conhecido
      setInputText(String(value));
      // Encerra o tratamento de saída de foco
      return;
    }

    // Aplica o limite [min, max] e o arredondamento ao número digitado
    const normalized = clampAndRound(parsed);
    // Propaga o valor normalizado caso tenha mudado
    if (normalized !== value) {
      // Atualiza o estado do formulário pai
      onChange(normalized);
    }
    // Sincroniza o texto formatado no input
    setInputText(String(normalized));
  };

  // Classe compartilhada para os botões de decremento e incremento
  const stepperButtonClass =
    'flex items-center justify-center w-9 shrink-0 border-l border-[#1F2E38] bg-[#111920] text-[#94A3B8] hover:bg-[#17242E] hover:text-[#FFFFFF] active:bg-[#1F2E38] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-[#17242E] focus-visible:text-[#2F9E41]';

  // Renderiza o container unificado com input numérico, sufixo opcional e botões - / +
  return (
    // Moldura externa com foco unificado no verde IFMG (#2F9E41)
    <div className="flex items-stretch w-full bg-[#0D161E] rounded-lg border-[1.5px] border-[#243B48] focus-within:border-[#2F9E41] focus-within:ring-1 focus-within:ring-[#2F9E41] transition-all overflow-hidden">
      {/* Input numérico sem as setas nativas do navegador */}
      <input
        // ID vinculado ao label externo
        id={id}
        // Nome do campo no formulário
        name={name}
        // Mantém tipo number para teclado numérico e semântica HTML
        type="number"
        // Limite mínimo do campo
        min={min}
        // Limite máximo do campo
        max={max}
        // Passo de incremento configurado
        step={step}
        // Valor textual controlado localmente
        value={inputText}
        // Trata alterações digitadas pelo usuário
        onChange={handleInputChange}
        // Normaliza e limita o valor ao perder o foco
        onBlur={handleBlur}
        // Estilo transparente integrado ao container com alinhamento tabular
        className="w-full min-w-0 bg-transparent text-[#FFFFFF] font-medium text-sm tabular-nums pl-3.5 pr-2 py-2.5 focus:outline-none no-spinner"
      />

      {/* Renderiza o sufixo da unidade quando informado */}
      {suffix && (
        <span className="flex items-center pr-3 text-xs text-[#94A3B8] font-medium select-none whitespace-nowrap">
          {suffix}
        </span>
      )}

      {/* Botão para diminuir o valor numérico */}
      <button
        // Tipo button para não submeter o formulário
        type="button"
        // Rótulo acessível descrevendo a ação de diminuir
        aria-label={`Diminuir ${ariaLabel}`}
        // Desabilita quando o valor já atingiu o mínimo
        disabled={value <= min}
        // Subtrai um passo ao clicar
        onClick={() => handleStep(-1)}
        // Aplica a estilização padrão dos botões do seletor
        className={stepperButtonClass}
      >
        {/* Ícone de menos */}
        <Minus className="w-3.5 h-3.5" />
      </button>

      {/* Botão para aumentar o valor numérico */}
      <button
        // Tipo button para não submeter o formulário
        type="button"
        // Rótulo acessível descrevendo a ação de aumentar
        aria-label={`Aumentar ${ariaLabel}`}
        // Desabilita quando o valor já atingiu o máximo
        disabled={value >= max}
        // Soma um passo ao clicar
        onClick={() => handleStep(1)}
        // Aplica a estilização padrão dos botões do seletor
        className={stepperButtonClass}
      >
        {/* Ícone de mais */}
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
