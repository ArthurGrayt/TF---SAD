// Verifica se a aplicação está rodando em modo de desenvolvimento no Vite
if (import.meta.env.DEV) {
  // Importa dinamicamente o react-grab apenas em desenvolvimento
  import('react-grab').then((m) =>
    // Configura as opções na instância global já inicializada automaticamente
    m.getGlobalApi()?.setOptions({
      // Define o modo de ativação por alternância (toggle)
      activationMode: 'toggle',
      // Permite ativar o React Grab mesmo com foco dentro de campos de input
      allowActivationInsideInput: true,
      // Limita o contexto copiado a no máximo 3 linhas ao redor do elemento
      maxContextLines: 3,
    }),
  );
}

// Importa o modo estrito do React para detectar problemas potenciais em desenvolvimento
import { StrictMode } from 'react';
// Importa a função createRoot para montar a árvore React no DOM
import { createRoot } from 'react-dom/client';
// Importa a folha de estilos global com Tailwind CSS
import './index.css';
// Importa o componente raiz da aplicação
import App from './App.tsx';

// Seleciona o elemento HTML com id 'root' e renderiza a aplicação dentro do StrictMode
createRoot(document.getElementById('root')!).render(
  // Envolve o App em StrictMode para verificações adicionais de ciclo de vida
  <StrictMode>
    {/* Renderiza o componente principal da aplicação */}
    <App />
  </StrictMode>,
);
