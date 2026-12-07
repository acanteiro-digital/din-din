// Ícones simples em SVG (traço), os mesmos do protótipo.
const CAMINHOS = {
  inicio: <><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /></>,
  orcamento: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /></>,
  fixos: <><path d="M4 8h13l-3-3" /><path d="M20 16H7l3 3" /></>,
  pessoas: <><circle cx="9" cy="9" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><path d="M16 6.5a3 3 0 0 1 0 5.5" /><path d="M18 14.5c1.8.8 3 2.6 3 5" /></>,
  voltar: <path d="M15 5l-7 7 7 7" />,
  cadeado: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  sair: <><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4" /><path d="M6 12h10" /></>,
}

export type NomeIcone = keyof typeof CAMINHOS

export function Icone({ nome, tamanho = 22 }: { nome: NomeIcone; tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {CAMINHOS[nome]}
    </svg>
  )
}
