import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, GoogleAuthProvider } from 'firebase/auth'
import { firebaseConfig } from './firebase-config'
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// As chaves ficam em src/firebase-config.ts (não são senhas).
const config = firebaseConfig

/** Falso se as chaves em firebase-config.ts estiverem vazias. */
export const firebaseConfigurado = Boolean(config.apiKey && config.projectId && config.appId)

const app = firebaseConfigurado ? initializeApp(config) : null

export const auth = app ? getAuth(app) : null

// Cache local: o app abre e aceita lançamentos mesmo sem sinal (no mercado),
// e envia ao Firestore quando a conexão voltar.
export const db = app
  ? initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      ignoreUndefinedProperties: true,
    })
  : null

// Emuladores locais (npm run emuladores): testar sem tocar nos dados reais.
// Ligue com VITE_USAR_EMULADOR=true no .env.local.
if (import.meta.env.VITE_USAR_EMULADOR === 'true' && auth && db) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
