import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/geologica'
import './index.css'
import App from './App.tsx'
import { ToastProvider } from './context/ToastContext.tsx'
import { TransitionProvider } from './context/TransitionContext.tsx'
import { AppProvider } from './context/AppContext.tsx'
import { LanguageProvider } from './context/LanguageContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LanguageProvider>
      <ToastProvider>
        <TransitionProvider>
          <AppProvider>
            <App />
          </AppProvider>
        </TransitionProvider>
      </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
