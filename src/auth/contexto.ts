import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'

export type Auth = {
  usuario: User | null
  carregando: boolean
  erro: string | null
  entrar: () => Promise<void>
  sair: () => Promise<void>
}

export const AuthContext = createContext<Auth | null>(null)

/** Use dentro de qualquer componente para saber quem está logado. */
export function useAuth(): Auth {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}
