const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Centavos → "R$ 1.234,56". */
export function formatarDinheiro(centavos: number): string {
  return BRL.format(centavos / 100)
}

/**
 * Lê o que a pessoa digitou no campo de valor e devolve centavos (inteiro).
 * Aceita "38,70", "1.234,56", "38.7", "1234" e ignora "R$" e espaços.
 * Devolve 0 quando não há número.
 */
export function lerValor(texto: string): number {
  const s = texto.replace(/[^\d.,]/g, '')
  if (!s) return 0
  const virgula = s.lastIndexOf(',')
  const ponto = s.lastIndexOf('.')
  let n: string
  if (virgula > -1) {
    // Vírgula é o decimal; pontos são separador de milhar.
    n = s.replace(/\./g, '').replace(',', '.')
  } else if (ponto > -1) {
    // Só ponto: é decimal se houver um só, com 1 ou 2 casas depois ("38.7"); senão é milhar ("1.234").
    const casas = s.length - ponto - 1
    n = (casas === 1 || casas === 2) && s.indexOf('.') === ponto ? s : s.replace(/\./g, '')
  } else {
    n = s
  }
  const v = Number.parseFloat(n)
  return Number.isFinite(v) ? Math.round(v * 100) : 0
}
