# DinDin

App pessoal de **despesas e receitas da casa**, com login Google e acesso liberado pelo administrador.
Feito com a mesma receita do [appcar](https://github.com/acanteiro-digital/appcar): React + Firebase.

- No computador o site mostra o layout de desktop (menu lateral). No celular, o layout de celular (abas embaixo e botão "+ Lançar").
- No Android/iPhone ele vira app pela opção **Adicionar à tela inicial** do navegador (PWA). Não há app nativo.
- O protótipo clicável das telas está em `prototipo/` (abra `prototipo/index.html`).

## Stack

| Parte | Tecnologia |
|---|---|
| Front-end | React + Vite + TypeScript |
| Login | Firebase Authentication (Google) |
| Banco | Cloud Firestore (São Paulo, com cache offline) |
| Hospedagem | Firebase Hosting |
| CI | GitHub Actions (lint, testes e build a cada push/PR; publica a cada Merge no `main`) |

Projeto Firebase: **dindin-c1c27**. As chaves do app Web ficam em `src/firebase-config.ts` (não são segredo; quem protege os dados são as regras em `firestore.rules`).

## Quem pode entrar

Só entra quem tem o e-mail na coleção `acessos` do Firestore. O id de cada documento é o e-mail Google, em minúsculas.

| Campo | Valor |
|---|---|
| `papel` | `admin` (libera e remove e-mails na tela Pessoas) ou `membro` (só usa o app) |
| `dono` | `true` só no documento do dono. Ninguém remove nem rebaixa o dono. |

### Liberar o dono (uma vez, no console)

O primeiro acesso precisa ser criado à mão, porque ainda não existe administrador para liberar:

1. Console do Firebase › **Firestore Database › Dados › + Iniciar coleção**.
2. ID da coleção: `acessos`.
3. ID do documento: o seu e-mail Google, **todo em minúsculas**.
4. Campos: `papel` (string) = `admin` e `dono` (boolean) = `true`. **Salvar**.

Depois disso, entre no app e libere os outros e-mails em **Pessoas**.

## Publicar

**Automático:** cada **Merge** no `main` roda lint, testes e build no GitHub e, se tudo passar,
publica o site e as regras (`.github/workflows/ci.yml`, job `publicar`). Site: https://dindin-c1c27.web.app

### Publicação automática: configurar (uma vez)

1. No Cloud Shell (https://console.cloud.google.com/?cloudshell=true), rode:

```bash
gcloud config set project dindin-c1c27
gcloud iam service-accounts create github-publicar --display-name="Publicar pelo GitHub"
CONTA=github-publicar@dindin-c1c27.iam.gserviceaccount.com
gcloud projects add-iam-policy-binding dindin-c1c27 --member="serviceAccount:$CONTA" --role=roles/firebase.admin --condition=None
gcloud projects add-iam-policy-binding dindin-c1c27 --member="serviceAccount:$CONTA" --role=roles/serviceusage.serviceUsageConsumer --condition=None
gcloud iam service-accounts keys create chave.json --iam-account="$CONTA"
cat chave.json
```

2. Copie **todo** o texto que apareceu (de `{` até `}`).
3. No GitHub: **Settings › Secrets and variables › Actions › New repository secret**.
   Nome: `FIREBASE_SERVICE_ACCOUNT`; cole o texto em **Secret** e salve.
4. Apague a chave do Cloud Shell: `rm chave.json`

### Publicar à mão (plano B, pelo Cloud Shell)

```bash
unzip -q "din-din-main.zip" && cd din-din-main
npm ci && npm run build
npx firebase deploy --only hosting,firestore:rules --project dindin-c1c27
```

## Desenvolver (para quem tem Node no computador)

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm test
npm run build
npm run emuladores   # Auth e Firestore locais (precisa de Java); use VITE_USAR_EMULADOR=true no .env.local
```

## Roteiro (uma etapa por branch / pull request)

1. [x] Base: Vite + React + TS, CI e Hosting, login Google, controle de acesso por e-mail (tela Pessoas), layout de computador e de celular
2. [x] Lançamentos: despesa e receita com valor, categoria, forma de pagamento, descrição, data e quem lançou; totais do mês e lista com excluir no Início
3. [x] Início do mês: "para onde foi" por categoria, pagamento e pessoa; corrigir um lançamento
4. [x] Orçamento por categoria (limites do mês; valem para os meses seguintes até mudar)
5. [x] Fixos e parcelas do cartão (cadastro por administradores; lançar o que falta no mês)
6. [ ] Instalar no celular (PWA) e offline
7. [ ] Ler foto da nota

## Modelo de dados (Firestore)

```
acessos/{email}     papel ('admin' | 'membro'), nome?, dono?, liberadoPor, liberadoEm
lancamentos/{id}    tipo ('despesa' | 'receita'), centavos (inteiro), categoria, pagamento, descricao,
                    data ('2026-12-07'), mes ('2026-12'), criadoPor (uid), criadoPorNome, criadoEm,
                    origem? ('fixo:{id}' | 'parcela:{id}', quando lançado pela tela Fixos)
fixos/{id}          nome, centavos, dia, categoria, pagamento
orcamentos/{mes}    mes, limites { categoria: centavos }
parcelas/{id}       nome, centavos (de cada parcela), total, primeiroMes ('2026-06'), dia, categoria, pagamento
```
