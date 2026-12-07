import { doc, onSnapshot } from 'firebase/firestore'
import { useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '../auth/contexto'
import { db } from '../firebase'
import { normalizarEmail } from '../lib/email'
import type { Acesso } from '../tipos'
import { AcessoContext, type EstadoAcesso } from './contexto'

/**
 * Confere se o e-mail de quem entrou está em acessos/{email}.
 * Fica escutando: se um administrador liberar ou remover o e-mail,
 * a tela muda sozinha, sem precisar recarregar.
 */
export function AcessoProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const email = usuario?.email ? normalizarEmail(usuario.email) : null
  const [estado, setEstado] = useState<EstadoAcesso & { email: string | null }>({ carregando: true, acesso: null, email: null })

  useEffect(() => {
    if (!db || !email) return
    return onSnapshot(
      doc(db, 'acessos', email),
      (snap) => setEstado({ carregando: false, email, acesso: snap.exists() ? ({ email, ...snap.data() } as Acesso) : null }),
      // Sem permissão para ler = e-mail não liberado.
      () => setEstado({ carregando: false, email, acesso: null }),
    )
  }, [email])

  // Enquanto a resposta for de outro e-mail (troca de conta), ainda está carregando.
  const valor: EstadoAcesso = estado.email === email ? estado : { carregando: Boolean(email), acesso: null }
  return <AcessoContext.Provider value={valor}>{children}</AcessoContext.Provider>
}
