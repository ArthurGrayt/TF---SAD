// Importa o componente customizado de seletor numérico com botões de incremento e decremento
import { NumberStepperInput } from './NumberStepperInput';

// Define as propriedades aceitas pelo bloco de desempenho acadêmico
interface PerformanceSectionProps {
  // Quantidade de disciplinas aprovadas no 1º semestre
  disciplinasAprovadas: number;
  // Nota média obtida na escala de 0 a 20
  notaMedia: number;
  // Callback para atualizar o número de disciplinas aprovadas
  onChangeDisciplinas: (value: number) => void;
  // Callback para atualizar a nota média
  onChangeNotaMedia: (value: number) => void;
}

// Componente responsável pelo Bloco 3: Desempenho no 1º Semestre
export function PerformanceSection({
  disciplinasAprovadas,
  notaMedia,
  onChangeDisciplinas,
  onChangeNotaMedia,
}: PerformanceSectionProps) {
  // Retorna a seção com os dois indicadores empilhados para equilibrar altura na coluna direita
  return (
    // Seção do terceiro bloco do formulário
    <section>
      {/* Título do bloco em caixa alta e cor secundária */}
      <span className="block text-xs font-semibold tracking-wider uppercase text-[#94A3B8] mb-4">
        3. Desempenho no 1º Semestre
      </span>

      {/* Pilha vertical dos campos de desempenho para alinhamento de altura com o Bloco 2 */}
      <div className="flex flex-col gap-5">
        {/* Campo de Disciplinas Aprovadas */}
        <div className="flex flex-col">
          {/* Rótulo associado ao campo de disciplinas */}
          <label
            htmlFor="campo-aprovadas"
            className="text-sm text-[#FFFFFF] font-medium mb-2"
          >
            Disciplinas aprovadas
          </label>

          {/* Seletor numérico controlado de disciplinas aprovadas */}
          <NumberStepperInput
            // ID vinculado ao label
            id="campo-aprovadas"
            // Nome do campo no formulário
            name="disciplinas_aprovadas"
            // Valor controlado atual
            value={disciplinasAprovadas}
            // Quantidade mínima
            min={0}
            // Quantidade máxima
            max={10}
            // Passo unitário
            step={1}
            // Descrição acessível para os botões do seletor
            ariaLabel="disciplinas aprovadas"
            // Atualiza o estado com o novo valor numérico
            onChange={onChangeDisciplinas}
          />

          {/* Texto auxiliar explicativo abaixo do campo */}
          <span className="text-xs text-[#94A3B8] mt-1.5">
            Total concluído com aprovação
          </span>
        </div>

        {/* Campo de Nota Média (0 a 20) */}
        <div className="flex flex-col">
          {/* Rótulo associado ao campo de nota média */}
          <label
            htmlFor="campo-media"
            className="text-sm text-[#FFFFFF] font-medium mb-2"
          >
            Nota média (0 a 20)
          </label>

          {/* Seletor numérico com suporte a casas decimais e sufixo '/ 20' */}
          <NumberStepperInput
            // ID vinculado ao label
            id="campo-media"
            // Nome do campo no formulário
            name="nota_media"
            // Valor controlado atual
            value={notaMedia}
            // Nota mínima da escala
            min={0}
            // Nota máxima da escala
            max={20}
            // Incremento decimal permitido
            step={0.1}
            // Sufixo fixo indicando o teto da escala acadêmica
            suffix="/ 20"
            // Descrição acessível para os botões do seletor
            ariaLabel="nota média"
            // Atualiza o estado com o novo valor numérico
            onChange={onChangeNotaMedia}
          />

          {/* Texto auxiliar informando a escala padrão do UCI Dataset */}
          <span className="text-xs text-[#94A3B8] mt-1.5">
            Escala acadêmica padrão UCI (0 a 20 valores)
          </span>
        </div>
      </div>
    </section>
  );
}
