import type { Lancamento } from '../tipos'

export type Grupo = { nome: string; centavos: number }

/** Soma as despesas por um campo (categoria, pagamento ou quem lançou), do maior para o menor. */
export function agruparDespesas(lista: Lancamento[], chave: (l: Lancamento) => string): Grupo[] {
  const somas = new Map<string, number>()
  for (const l of lista) {
    if (l.tipo !== 'despesa') continue
    const nome = chave(l) || 'Sem nome'
    somas.set(nome, (somas.get(nome) ?? 0) + l.centavos)
  }
  return [...somas].map(([nome, centavos]) => ({ nome, centavos })).sort((a, b) => b.centavos - a.centavos || a.nome.localeCompare(b.nome))
}

/** Porcentagem inteira de `parte` em `total` (0 quando o total é 0). */
export function porcentagem(parte: number, total: number): number {
  return total > 0 ? Math.round((parte / total) * 100) : 0
}
