import { describe, expect, it } from 'vitest'
import { dataNoMes, mesesEntre, parcelaDoMes, terminaEm } from './fixos'

describe('parcelas', () => {
  const p = { primeiroMes: '2026-06', total: 10 }
  it('conta os meses entre dois meses, virando o ano', () => {
    expect(mesesEntre('2026-06', '2026-09')).toBe(3)
    expect(mesesEntre('2026-11', '2027-02')).toBe(3)
  })
  it('acha a parcela do mês', () => {
    expect(parcelaDoMes(p, '2026-06')).toBe(1)
    expect(parcelaDoMes(p, '2026-12')).toBe(7)
    expect(parcelaDoMes(p, '2027-03')).toBe(10)
  })
  it('fora do período não tem parcela', () => {
    expect(parcelaDoMes(p, '2026-05')).toBeNull()
    expect(parcelaDoMes(p, '2027-04')).toBeNull()
  })
  it('diz quando termina', () => {
    expect(terminaEm(p)).toBe('março de 2027')
  })
})

describe('dataNoMes', () => {
  it('usa o dia escolhido', () => {
    expect(dataNoMes('2026-12', 5)).toBe('2026-12-05')
  })
  it('não passa do último dia do mês', () => {
    expect(dataNoMes('2027-02', 31)).toBe('2027-02-28')
    expect(dataNoMes('2028-02', 31)).toBe('2028-02-29')
  })
})
