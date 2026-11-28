// Importa a função defineConfig do Vite para configurar o bundler com tipagem segura
import { defineConfig } from 'vite'
// Importa o plugin oficial do React para habilitar JSX e Fast Refresh
import react from '@vitejs/plugin-react'
// Importa o plugin do Tailwind CSS v4 para integração nativa com o Vite
import tailwindcss from '@tailwindcss/vite'

// Exporta a configuração padrão do projeto Vite
export default defineConfig({
  // Registra os plugins do React e do Tailwind CSS no pipeline de build
  plugins: [react(), tailwindcss()],
})
