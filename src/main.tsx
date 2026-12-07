import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthProvider.tsx'
import { RotaProtegida } from './auth/RotaProtegida.tsx'
import { AcessoProvider } from './dados/AcessoProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RotaProtegida>
          <AcessoProvider>
            <App />
          </AcessoProvider>
        </RotaProtegida>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
