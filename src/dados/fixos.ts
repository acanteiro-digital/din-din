import { addDoc, collection, deleteDoc, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import type { Fixo, Parcela } from '../tipos'

type Colecao = 'fixos' | 'parcelas'

/** Escuta a coleção inteira (são poucos itens), em ordem de dia e nome. */
function escutar<T extends { dia: number; nome: string }>(colecao: Colecao, aoMudar: (lista: T[]) => void, aoErrar: () => void) {
  if (!db) return () => {}
  return onSnapshot(
    collection(db, colecao),
    (snap) => aoMudar(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T).sort((a, b) => a.dia - b.dia || a.nome.localeCompare(b.nome))),
    aoErrar,
  )
}

async function buscar<T>(colecao: Colecao, id: string): Promise<T | null> {
  if (!db) return null
  const snap = await getDoc(doc(db, colecao, id))
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null
}

/** Cria (sem id) ou substitui (com id). Sem await: com o cache offline, grava quando houver sinal. */
function salvar(colecao: Colecao, id: string | undefined, dados: object) {
  if (!db) return
  const gravacao = id ? setDoc(doc(db, colecao, id), dados) : addDoc(collection(db, colecao), dados)
  void gravacao.catch((e) => console.error(`Gravação em ${colecao} recusada`, e))
}

export const escutarFixos = (aoMudar: (l: Fixo[]) => void, aoErrar: () => void) => escutar<Fixo>('fixos', aoMudar, aoErrar)
export const escutarParcelas = (aoMudar: (l: Parcela[]) => void, aoErrar: () => void) => escutar<Parcela>('parcelas', aoMudar, aoErrar)
export const buscarFixo = (id: string) => buscar<Fixo>('fixos', id)
export const buscarParcela = (id: string) => buscar<Parcela>('parcelas', id)
export const salvarFixo = (id: string | undefined, dados: Omit<Fixo, 'id'>) => salvar('fixos', id, dados)
export const salvarParcela = (id: string | undefined, dados: Omit<Parcela, 'id'>) => salvar('parcelas', id, dados)

export async function excluirFixo(id: string) {
  if (db) await deleteDoc(doc(db, 'fixos', id))
}
export async function excluirParcela(id: string) {
  if (db) await deleteDoc(doc(db, 'parcelas', id))
}
