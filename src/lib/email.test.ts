import { describe, expect, it } from 'vitest'
import { emailValido, normalizarEmail } from './email'

describe('normalizarEmail', () => {
  it('tira espaços e deixa em minúsculas', () => {
    expect(normalizarEmail('  Paula.Silva@Gmail.com ')).toBe('paula.silva@gmail.com')
  })
})

describe('emailValido', () => {
  it('aceita e-mail comum', () => {
    expect(emailValido('paula@gmail.com')).toBe(true)
  })
  it('recusa texto sem @ ou sem domínio', () => {
    expect(emailValido('paula')).toBe(false)
    expect(emailValido('paula@gmail')).toBe(false)
    expect(emailValido('pa ula@gmail.com')).toBe(false)
  })
})
