import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/contexto'
import { Titulo } from '../componentes/Topo'
import { escutarAcessos, liberarEmail, removerAcesso, trocarPapel } from '../dados/acessos'
import { useAcesso } from '../dados/contexto'
import { emailValido, normalizarEmail } from '../lib/email'
import type { Acesso, Papel } from '../tipos'

/** Conta de quem está usando e, para administradores, a lista de e-mails liberados. */
export function Pessoas() {
  const { usuario, sair } = useAuth()
  const { acesso } = useAcesso()
  const admin = acesso?.papel === 'admin'

  return (
    <div className="pagina">
      <Titulo texto={admin ? 'Pessoas e acessos' : 'Sua conta'} />

      <section className="cartao">
        <div className="pessoa-linha">
          <span className="avatar">{(usuario?.displayName ?? usuario?.email ?? '?').charAt(0).toUpperCase()}</span>
          <div className="cresce">
            <div className="pessoa-nome">
              {usuario?.displayName} <span className="apagado">(você)</span>
            </div>
            <div className="pessoa-email">{usuario?.email}</div>
          </div>
          <span className="pilula">{acesso?.dono ? 'Dono' : admin ? 'Administrador' : 'Membro'}</span>
        </div>
      </section>

      {admin && <ListaAcessos />}

      <div className="cresce" />
      <button type="button" className="botao secundario" onClick={sair}>
        Sair
      </button>
    </div>
  )
}

function ListaAcessos() {
  const { usuario } = useAuth()
  const meuEmail = normalizarEmail(usuario?.email ?? '')
  const [lista, setLista] = useState<Acesso[]>([])
  const [erroLista, setErroLista] = useState(false)
  const [removendo, setRemovendo] = useState<string | null>(null)
  const [novoEmail, setNovoEmail] = useState('')
  const [novoPapel, setNovoPapel] = useState<Papel>('membro')
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => escutarAcessos(setLista, () => setErroLista(true)), [])

  async function liberar(e: FormEvent) {
    e.preventDefault()
    const email = normalizarEmail(novoEmail)
    if (!emailValido(email)) return setErro('Digite um e-mail válido, como nome@gmail.com.')
    if (lista.some((p) => p.email === email)) return setErro('Esse e-mail já está liberado.')
    setErro(null)
    setSalvando(true)
    try {
      await liberarEmail(email, novoPapel, meuEmail)
      setNovoEmail('')
      setNovoPapel('membro')
    } catch {
      setErro('Não foi possível liberar. Tente de novo.')
    } finally {
      setSalvando(false)
    }
  }

  async function mudarPapel(email: string, papel: Papel) {
    try {
      await trocarPapel(email, papel, meuEmail)
    } catch {
      setErro('Não foi possível trocar o perfil.')
    }
  }

  async function remover(email: string) {
    setRemovendo(null)
    try {
      await removerAcesso(email)
    } catch {
      setErro('Não foi possível remover o acesso.')
    }
  }

  return (
    <>
      <p className="apagado" style={{ margin: 0 }}>
        Só os e-mails desta lista entram no DinDin. Use o e-mail exato da conta Google da pessoa.
      </p>
      <section className="cartao" style={{ padding: '4px 16px' }}>
        {erroLista && <p className="erro">Não foi possível carregar a lista.</p>}
        {lista
          .filter((p) => p.email !== meuEmail)
          .map((p) => (
            <div key={p.email} className="pessoa">
              <div className="pessoa-linha">
                <span className="avatar pequeno">{p.email.charAt(0).toUpperCase()}</span>
                <div className="cresce">
                  {p.nome && <div className="pessoa-nome">{p.nome}</div>}
                  <div className="pessoa-email">{p.email}</div>
                </div>
                {p.dono && <span className="pilula">Dono</span>}
              </div>
              {!p.dono && (
                <div className="pessoa-controles">
                  <select className="campo" value={p.papel} onChange={(e) => mudarPapel(p.email, e.target.value as Papel)} aria-label={`Perfil de ${p.email}`}>
                    <option value="admin">Administrador</option>
                    <option value="membro">Membro</option>
                  </select>
                  {removendo === p.email ? (
                    <div className="confirmar">
                      <button type="button" className="sim" onClick={() => remover(p.email)}>
                        Remover
                      </button>
                      <button type="button" onClick={() => setRemovendo(null)}>
                        Não
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="remover" onClick={() => setRemovendo(p.email)}>
                      Remover acesso
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        {!erroLista && lista.length <= 1 && <p className="dica" style={{ margin: '12px 0' }}>Ninguém mais liberado ainda.</p>}
      </section>

      <section className="cartao">
        <h2 style={{ marginBottom: 12 }}>Liberar novo e-mail</h2>
        <form className="pilha" style={{ gap: 12 }} onSubmit={liberar} noValidate>
          <div className="campo-grupo">
            <label htmlFor="novoEmail">E-mail Google</label>
            <input id="novoEmail" className="campo" type="email" inputMode="email" autoComplete="off" placeholder="nome@gmail.com" value={novoEmail} onChange={(e) => setNovoEmail(e.target.value)} />
          </div>
          <div className="campo-grupo">
            <label htmlFor="novoPerfil">Perfil</label>
            <select id="novoPerfil" className="campo" value={novoPapel} onChange={(e) => setNovoPapel(e.target.value as Papel)}>
              <option value="membro">Membro</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button type="submit" className="botao" disabled={salvando}>
            {salvando ? 'Liberando…' : 'Liberar acesso'}
          </button>
        </form>
      </section>
    </>
  )
}
