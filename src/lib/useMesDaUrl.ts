import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { chaveMes } from './mes'

/** Mês escolhido no endereço (?mes=2026-12), como no Início. */
export function useMesDaUrl() {
  const [params, setParams] = useSearchParams()
  const [mesAtual] = useState(() => chaveMes(new Date()))
  const mesUrl = params.get('mes')
  const mes = mesUrl && /^\d{4}-\d{2}$/.test(mesUrl) ? mesUrl : mesAtual
  const irPara = (m: string) => setParams(m === mesAtual ? {} : { mes: m }, { replace: true })
  return { mes, irPara }
}
