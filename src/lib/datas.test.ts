import { describe, expect, it } from 'vitest'
import { hojeISO, rotuloDia } from './datas'

const agora = new Date(2026, 11, 7, 10)

describe('datas', () => {
  it('monta a data de hoje', () => {
    expect(hojeISO(agora)).toBe('2026-12-07')
  })
  it('escreve hoje, ontem e outros dias', () => {
    expect(rotuloDia('2026-12-07', agora)).toBe('Hoje')
    expect(rotuloDia('2026-12-06', agora)).toBe('Ontem')
    expect(rotuloDia('2026-12-01', agora)).toBe('ter, 1 dez')
  })
  it('ontem vira o mês', () => {
    expect(rotuloDia('2026-11-30', new Date(2026, 11, 1))).toBe('Ontem')
  })
})
