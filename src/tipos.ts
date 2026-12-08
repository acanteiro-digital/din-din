import type { Timestamp } from 'firebase/firestore'

/** Perfil de quem usa o DinDin. */
export type Papel = 'admin' | 'membro'

/** Documento acessos/{email}: quem pode entrar no app. */
export type Acesso = {
  email: string
  papel: Papel
  nome?: string
  /** Só o dono tem. Ninguém remove nem rebaixa o dono. */
  dono?: boolean
  liberadoPor?: string
  liberadoEm?: Timestamp
}

export type TipoLancamento = 'despesa' | 'receita'

/** Documento lancamentos/{id}. Valor sempre em centavos. */
export type Lancamento = {
  id: string
  tipo: TipoLancamento
  centavos: number
  categoria: string
  pagamento: string
  descricao: string
  /** "2026-12-07" */
  data: string
  /** "2026-12": facilita buscar o mês sem índice extra. */
  mes: string
  criadoPor: string
  criadoPorNome: string
  criadoEm?: Timestamp
}

export type NovoLancamento = Pick<Lancamento, 'tipo' | 'centavos' | 'categoria' | 'pagamento' | 'descricao' | 'data'>
