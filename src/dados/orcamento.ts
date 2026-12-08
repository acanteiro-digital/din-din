import { collection, doc, getDocs, limit, onSnapshot, orderBy, query, setDoc, where } from 'firebase/firestore'
import { db } from '../firebase'
import type { Orcamento } from '../tipos'

/** Plano usado no mês e de qual mês ele veio (o próprio, ou o último mês que teve plano). */
export type PlanoDoMes = { limites: Record<string, number>; deMes: string | null }

/**
 * Escuta o plano do mês. Se o mês ainda não tem plano, usa o do mês mais recente
 * antes dele: assim o orçamento vale todo mês até alguém mudar.
 */
export function escutarPlano(mes: string, aoMudar: (p: PlanoDoMes) => void, aoErrar: () => void): () => void {
  const banco = db
  if (!banco) return () => {}
  let ativo = true
  const parar = onSnapshot(
    doc(banco, 'orcamentos', mes),
    (snap) => {
      if (snap.exists()) return aoMudar({ limites: (snap.data() as Orcamento).limites ?? {}, deMes: mes })
      getDocs(query(collection(banco, 'orcamentos'), where('mes', '<', mes), orderBy('mes', 'desc'), limit(1)))
        .then((r) => {
          if (!ativo) return
          const anterior = r.docs[0]?.data() as Orcamento | undefined
          aoMudar(anterior ? { limites: anterior.limites ?? {}, deMes: anterior.mes } : { limites: {}, deMes: null })
        })
        .catch(() => ativo && aoErrar())
    },
    aoErrar,
  )
  return () => {
    ativo = false
    parar()
  }
}

/** Grava os limites do mês (só administradores; as regras conferem). */
export async function salvarPlano(mes: string, limites: Record<string, number>): Promise<void> {
  if (!db) return
  await setDoc(doc(db, 'orcamentos', mes), { mes, limites })
}
