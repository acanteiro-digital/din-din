import { createContext, useContext } from 'react'
import type { Acesso } from '../tipos'

export type EstadoAcesso = {
  carregando: boolean
  /** null: o e-mail de quem entrou não está liberado. */
  acesso: Acesso | null
}

export const AcessoContext = createContext<EstadoAcesso | null>(null)

/** O acesso de quem está usando o app (papel, se é dono…). */
export function useAcesso(): EstadoAcesso {
  const ctx = useContext(AcessoContext)
  if (!ctx) throw new Error('useAcesso precisa estar dentro de <AcessoProvider>')
  return ctx
}
