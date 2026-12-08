import type { Lancamento } from '../tipos'

export type Situacao = 'acima' | 'no-limite' | 'perto' | 'dentro'

export type LinhaOrcamento = { categoria: string; limite: number; gasto: number; situacao: Situacao }

export type ResumoOrcamento = {
  linhas: LinhaOrcamento[]
  planejado: number
  gasto: number
  /** Gasto em categorias sem limite. */
  semLimite: number
  /** planejado - gasto (negativo = passou do plano). */
  sobra: number
}

/** Perto do limite a partir de 90% do valor. */
const PERTO = 0.9

export function situacao(gasto: number, limite: number): Situacao {
  if (gasto > limite) return 'acima'
  if (gasto === limite) return 'no-limite'
  if (gasto >= limite * PERTO) return 'perto'
  return 'dentro'
}

/** Compara os limites do mês com as despesas lançadas. Linhas da mais apertada para a mais folgada. */
export function calcularOrcamento(limites: Record<string, number>, lancamentos: Lancamento[]): ResumoOrcamento {
  const gastoPor = new Map<string, number>()
  let gasto = 0
  for (const l of lancamentos) {
    if (l.tipo !== 'despesa') continue
    gasto += l.centavos
    gastoPor.set(l.categoria, (gastoPor.get(l.categoria) ?? 0) + l.centavos)
  }
  const linhas = Object.entries(limites)
    .filter(([, limite]) => limite > 0)
    .map(([categoria, limite]) => {
      const g = gastoPor.get(categoria) ?? 0
      return { categoria, limite, gasto: g, situacao: situacao(g, limite) }
    })
    .sort((a, b) => b.gasto / b.limite - a.gasto / a.limite || a.categoria.localeCompare(b.categoria))
  const planejado = linhas.reduce((t, l) => t + l.limite, 0)
  const comLimite = linhas.reduce((t, l) => t + l.gasto, 0)
  return { linhas, planejado, gasto, semLimite: gasto - comLimite, sobra: planejado - gasto }
}
