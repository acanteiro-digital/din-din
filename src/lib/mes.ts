const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

/** Chave do mês no formato "2026-12". */
export function chaveMes(data: Date): string {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`
}

/** Anda `delta` meses a partir da chave ("2026-12", 1 → "2027-01"). */
export function mudarMes(chave: string, delta: number): string {
  const [ano, mes] = chave.split('-').map(Number)
  return chaveMes(new Date(ano, mes - 1 + delta, 1))
}

/** "2026-12" → "dezembro". */
export function nomeMes(chave: string): string {
  return MESES[Number(chave.split('-')[1]) - 1]
}

/** "2026-12" → "Dezembro de 2026". */
export function rotuloMes(chave: string): string {
  const nome = nomeMes(chave)
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} de ${chave.split('-')[0]}`
}
