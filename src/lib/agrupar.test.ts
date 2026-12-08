import { describe, expect, it } from 'vitest'
import type { Lancamento } from '../tipos'
import { agruparDespesas, porcentagem } from './agrupar'

const l = (tipo: Lancamento['tipo'], centavos: number, categoria: string, criadoPorNome = 'Anderson'): Lancamento => ({
  id: String(Math.random()), tipo, centavos, categoria, pagamento: 'PIX', descricao: '', data: '2026-12-01', mes: '2026-12', criadoPor: 'u', criadoPorNome,
})

describe('agruparDespesas', () => {
  it('soma só despesas, do maior para o menor', () => {
    const lista = [l('despesa', 100, 'Mercado'), l('despesa', 500, 'Moradia'), l('despesa', 50, 'Mercado'), l('receita', 9999, 'Salário')]
    expect(agruparDespesas(lista, (x) => x.categoria)).toEqual([
      { nome: 'Moradia', centavos: 500 },
      { nome: 'Mercado', centavos: 150 },
    ])
  })
  it('agrupa por pessoa', () => {
    const lista = [l('despesa', 100, 'A', 'Paula'), l('despesa', 300, 'B', 'Anderson'), l('despesa', 100, 'C', 'Paula')]
    expect(agruparDespesas(lista, (x) => x.criadoPorNome).map((g) => g.nome)).toEqual(['Anderson', 'Paula'])
  })
})

describe('porcentagem', () => {
  it('arredonda e não divide por zero', () => {
    expect(porcentagem(1, 3)).toBe(33)
    expect(porcentagem(5, 0)).toBe(0)
  })
})
