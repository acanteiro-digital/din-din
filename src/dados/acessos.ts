import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { normalizarEmail } from '../lib/email'
import type { Acesso, Papel } from '../tipos'

/** Escuta a lista de acessos (só administradores conseguem ler). */
export function escutarAcessos(aoMudar: (lista: Acesso[]) => void, aoErrar: () => void): () => void {
  if (!db) return () => {}
  return onSnapshot(
    collection(db, 'acessos'),
    (snap) => {
      const lista = snap.docs.map((d) => ({ email: d.id, ...d.data() }) as Acesso)
      // Dono primeiro, depois por e-mail.
      lista.sort((a, b) => Number(Boolean(b.dono)) - Number(Boolean(a.dono)) || a.email.localeCompare(b.email))
      aoMudar(lista)
    },
    aoErrar,
  )
}

export async function liberarEmail(email: string, papel: Papel, liberadoPor: string): Promise<void> {
  if (!db) return
  await setDoc(doc(db, 'acessos', normalizarEmail(email)), {
    papel,
    liberadoPor: normalizarEmail(liberadoPor),
    liberadoEm: serverTimestamp(),
  })
}

export async function trocarPapel(email: string, papel: Papel, alteradoPor: string): Promise<void> {
  if (!db) return
  await updateDoc(doc(db, 'acessos', email), {
    papel,
    liberadoPor: normalizarEmail(alteradoPor),
    liberadoEm: serverTimestamp(),
  })
}

export async function removerAcesso(email: string): Promise<void> {
  if (!db) return
  await deleteDoc(doc(db, 'acessos', email))
}
