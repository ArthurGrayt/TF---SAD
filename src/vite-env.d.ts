// Referencia as declarações de tipos do cliente Vite (suporte a imports de CSS e assets)
/// <reference types="vite/client" />

// Declara as variáveis de ambiente tipadas expostas pelo Vite ao frontend
interface ImportMetaEnv {
  // URL base da API FastAPI (ex: http://localhost:8000)
  readonly VITE_API_URL: string;
  // Flag textual ('true' | 'false') para alternar entre resposta simulada e backend real
  readonly VITE_USE_MOCK: string;
}

// Estende a interface global ImportMeta para reconhecer import.meta.env tipado
interface ImportMeta {
  // Objeto somente leitura com as variáveis de ambiente do Vite
  readonly env: ImportMetaEnv;
}
