import type { Fixo, Lancamento, Parcela } from '../tipos'
import { mudarMes, rotuloMes } from './mes'

/** Quantos meses de `de` até `ate` ("2026-06" → "2026-09" = 3). */
export function mesesEntre(de: string, ate: string): number {
  const [a1, m1] = de.split('-').map(Number)
  const [a2, m2] = ate.split('-').map(Number)
  return (a2 - a1) * 12 + (m2 - m1)
}

/** Número da parcela que cai no mês (1 a total), ou null se o parcelamento não está ativo nesse mês. */
export function parcelaDoMes(p: Pick<Parcela, 'primeiroMes' | 'total'>, mes: string): number | null {
  const n = mesesEntre(p.primeiroMes, mes) + 1
  return n >= 1 && n <= p.total ? n : null
}

/** Mês da última parcela, por extenso ("abril de 2027"). */
export function terminaEm(p: Pick<Parcela, 'primeiroMes' | 'total'>): string {
  return rotuloMes(mudarMes(p.primeiroMes, p.total - 1)).toLowerCase()
}

/** Data do lançamento no mês: o dia escolhido, sem passar do último dia (31 em fevereiro vira 28 ou 29). */
export function dataNoMes(mes: string, dia: number): string {
  const [a, m] = mes.split('-').map(Number)
  const ultimo = new Date(a, m, 0).getDate()
  return `${mes}-${String(Math.min(Math.max(1, dia), ultimo)).padStart(2, '0')}`
}

/** Conjunto das origens já lançadas no mês ("fixo:abc", "parcela:xyz"). */
export function origensLancadas(lista: Lancamento[]): Set<string> {
  return new Set(lista.map((l) => l.origem).filter((o): o is string => Boolean(o)))
}

export const origemFixo = (f: Fixo) => `fixo:${f.id}`
export const origemParcela = (p: Parcela) => `parcela:${p.id}`
