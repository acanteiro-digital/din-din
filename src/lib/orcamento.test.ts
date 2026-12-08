import { describe, expect, it } from 'vitest'
import type { Lancamento } from '../tipos'
import { calcularOrcamento, situacao } from './orcamento'

const l = (tipo: Lancamento['tipo'], centavos: number, categoria: string): Lancamento => ({
  id: String(Math.random()), tipo, centavos, categoria, pagamento: 'PIX', descricao: '', data: '2026-12-01', mes: '2026-12', criadoPor: 'u', criadoPorNome: 'A',
})

describe('situacao', () => {
  it('classifica pelo quanto já foi gasto', () => {
    expect(situacao(110, 100)).toBe('acima')
    expect(situacao(100, 100)).toBe('no-limite')
    expect(situacao(90, 100)).toBe('perto')
    expect(situacao(89, 100)).toBe('dentro')
  })
})

describe('calcularOrcamento', () => {
  const lista = [l('despesa', 12000, 'Mercado'), l('despesa', 3000, 'Delivery'), l('despesa', 5000, 'Lazer'), l('receita', 100000, 'Salário')]
  const r = calcularOrcamento({ Mercado: 10000, Delivery: 10000, Moradia: 0 }, lista)

  it('soma planejado e gasto (só despesas)', () => {
    expect(r.planejado).toBe(20000)
    expect(r.gasto).toBe(20000)
    expect(r.sobra).toBe(0)
  })
  it('separa o gasto sem limite', () => {
    expect(r.semLimite).toBe(5000)
  })
  it('ignora limite zero e põe a mais apertada primeiro', () => {
    expect(r.linhas.map((x) => x.categoria)).toEqual(['Mercado', 'Delivery'])
    expect(r.linhas[0].situacao).toBe('acima')
  })
})
