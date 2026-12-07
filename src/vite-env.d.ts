/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'true' para usar os emuladores locais do Firebase. */
  readonly VITE_USAR_EMULADOR?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
