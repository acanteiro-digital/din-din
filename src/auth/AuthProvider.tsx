import { useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { auth, googleProvider } from '../firebase'
import { AuthContext } from './contexto'

/**
 * Guarda quem está logado e avisa o app inteiro quando isso muda.
 * O Firebase lembra o login entre visitas, então `carregando` começa
 * verdadeiro até ele responder se já existe uma sessão.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null)
  const [carregando, setCarregando] = useState(Boolean(auth))
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!auth) return
    // onAuthStateChanged devolve a função que cancela a escuta.
    return onAuthStateChanged(auth, (u) => {
      setUsuario(u)
      setCarregando(false)
    })
  }, [])

  async function entrar() {
    if (!auth) return
    setErro(null)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (e) {
      const codigo = (e as { code?: string }).code
      if (codigo !== 'auth/popup-closed-by-user' && codigo !== 'auth/cancelled-popup-request') {
        setErro('Não foi possível entrar. Tente de novo.')
      }
    }
  }

  async function sair() {
    if (auth) await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, erro, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  )
}
