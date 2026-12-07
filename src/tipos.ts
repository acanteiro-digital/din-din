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
