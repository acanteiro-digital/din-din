import { describe, expect, it } from 'vitest'
import { chaveMes, mudarMes, rotuloMes } from './mes'

describe('mês', () => {
  it('monta a chave com zero à esquerda', () => {
    expect(chaveMes(new Date(2026, 2, 15))).toBe('2026-03')
  })
  it('vira o ano para frente e para trás', () => {
    expect(mudarMes('2026-12', 1)).toBe('2027-01')
    expect(mudarMes('2026-01', -1)).toBe('2025-12')
  })
  it('escreve o mês por extenso', () => {
    expect(rotuloMes('2026-12')).toBe('Dezembro de 2026')
  })
})
