import { addDoc, collection, deleteDoc, doc, getDoc, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../firebase'
import type { Lancamento, NovoLancamento } from '../tipos'

/** Mais novo primeiro: por data e, no mesmo dia, pelo horário em que foi lançado. */
export function ordenarLancamentos(lista: Lancamento[]): Lancamento[] {
  return [...lista].sort((a, b) => {
    if (a.data !== b.data) return a.data < b.data ? 1 : -1
    return (b.criadoEm?.toMillis() ?? Number.MAX_SAFE_INTEGER) - (a.criadoEm?.toMillis() ?? Number.MAX_SAFE_INTEGER)
  })
}

/** Escuta os lançamentos de um mês ("2026-12"). Devolve a função que para de escutar. */
export function escutarMes(mes: string, aoMudar: (lista: Lancamento[]) => void, aoErrar: () => void): () => void {
  if (!db) return () => {}
  return onSnapshot(
    query(collection(db, 'lancamentos'), where('mes', '==', mes)),
    // serverTimestamps 'estimate': o lançamento recém-feito já aparece no topo, antes do servidor confirmar.
    (snap) => aoMudar(ordenarLancamentos(snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }) as Lancamento))),
    aoErrar,
  )
}

export function criarLancamento(novo: NovoLancamento, usuario: User): void {
  if (!db) return
  // Sem await no addDoc: com o cache offline, a gravação fica na fila e sobe quando houver sinal.
  void addDoc(collection(db, 'lancamentos'), {
    ...novo,
    mes: novo.data.slice(0, 7),
    criadoPor: usuario.uid,
    criadoPorNome: usuario.displayName?.split(' ')[0] || usuario.email || '',
    criadoEm: serverTimestamp(),
  }).catch((e) => console.error('Lançamento recusado pelo servidor', e))
}

export async function excluirLancamento(id: string): Promise<void> {
  if (!db) return
  await deleteDoc(doc(db, 'lancamentos', id))
}

/** Busca um lançamento para corrigir (usa o cache se estiver sem sinal). */
export async function buscarLancamento(id: string): Promise<Lancamento | null> {
  if (!db) return null
  const snap = await getDoc(doc(db, 'lancamentos', id))
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Lancamento) : null
}

/** Corrige os dados do lançamento. Quem lançou e quando continuam os mesmos. */
export function atualizarLancamento(id: string, dados: NovoLancamento): void {
  if (!db) return
  void updateDoc(doc(db, 'lancamentos', id), { ...dados, mes: dados.data.slice(0, 7) }).catch((e) => console.error('Correção recusada pelo servidor', e))
}
