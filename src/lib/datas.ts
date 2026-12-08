const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** Data local no formato "2026-12-07" (o input type="date" usa esse formato). */
export function hojeISO(agora = new Date()): string {
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`
}

/** "2026-12-07" → "Hoje", "Ontem" ou "seg, 7 dez". */
export function rotuloDia(data: string, agora = new Date()): string {
  const ontem = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - 1)
  if (data === hojeISO(agora)) return 'Hoje'
  if (data === hojeISO(ontem)) return 'Ontem'
  const [a, m, d] = data.split('-').map(Number)
  return `${DIAS[new Date(a, m - 1, d).getDay()]}, ${d} ${MESES[m - 1]}`
}
