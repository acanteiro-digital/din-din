# DinDin: instruções para o Claude

- Projeto de estudo do dono: explique as decisões em português, em passos pequenos.
- Idioma da interface e dos textos: português do Brasil. Nomes de código podem ser em português.
- Stack igual à do appcar: React + Vite + TypeScript, Firebase (Auth Google, Firestore, Hosting). Lint com `oxlint`, testes com `vitest`.
- Antes de commitar: `npm run lint && npm test && npm run build` devem passar.
- Uma etapa do roteiro (README) por branch/PR; não misturar etapas.
- Chaves do Firebase ficam em `src/firebase-config.ts`, no Git (a apiKey web não é segredo; quem protege são as regras). Não reescreva esse arquivo em mudanças de tela.
- Publicação: automática a cada Merge no `main` (job `publicar` do CI, secret `FIREBASE_SERVICE_ACCOUNT`). O dono não instala nada no computador.
- Acesso: só e-mails em `acessos/{email}` entram. Mudou `firestore.rules`? Teste no emulador.
- Layout: um código só; o CSS troca a cara em 900px (menu lateral no computador, abas embaixo e botão flutuante no celular).
- Visual: seguir o protótipo em `prototipo/` (cores em `src/index.css`).
- Valores em dinheiro: guardar em centavos (número inteiro).
