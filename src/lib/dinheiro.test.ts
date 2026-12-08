import { describe, expect, it } from 'vitest'
import { formatarDinheiro, lerValor } from './dinheiro'

describe('lerValor', () => {
  it('lê vírgula como decimal', () => {
    expect(lerValor('38,70')).toBe(3870)
    expect(lerValor('1.234,56')).toBe(123456)
  })
  it('lê ponto como decimal só com 1 ou 2 casas', () => {
    expect(lerValor('38.7')).toBe(3870)
    expect(lerValor('1.234')).toBe(123400)
  })
  it('ignora R$ e espaços', () => {
    expect(lerValor('R$ 12')).toBe(1200)
  })
  it('devolve 0 sem número', () => {
    expect(lerValor('')).toBe(0)
    expect(lerValor('abc')).toBe(0)
  })
})

describe('formatarDinheiro', () => {
  it('formata em reais', () => {
    expect(formatarDinheiro(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56')
  })
})
