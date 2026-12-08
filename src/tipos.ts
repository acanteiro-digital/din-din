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
  /** De onde veio, quando foi lançado pela tela Fixos: "fixo:{id}" ou "parcela:{id}". */
  origem?: string
}

export type NovoLancamento = Pick<Lancamento, 'tipo' | 'centavos' | 'categoria' | 'pagamento' | 'descricao' | 'data' | 'origem'>

/** Documento fixos/{id}: conta que se repete todo mês (condomínio, luz, assinaturas…). */
export type Fixo = {
  id: string
  nome: string
  centavos: number
  /** Dia do mês em que costuma vencer (1 a 31). */
  dia: number
  categoria: string
  pagamento: string
}

/** Documento parcelas/{id}: compra ou acordo parcelado. */
export type Parcela = {
  id: string
  nome: string
  /** Valor de cada parcela. */
  centavos: number
  /** Quantas parcelas no total. */
  total: number
  /** Mês da parcela 1, "2026-06". */
  primeiroMes: string
  dia: number
  categoria: string
  pagamento: string
}

/** Documento orcamentos/{mes}: limite de gasto por categoria, em centavos. */
export type Orcamento = {
  mes: string
  limites: Record<string, number>
}
