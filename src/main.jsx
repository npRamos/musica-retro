import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { FallaDeLaApp, LimiteDeError } from './componentes/LimiteDeError.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LimiteDeError alFallar={<FallaDeLaApp />}>
      <App />
    </LimiteDeError>
  </StrictMode>,
)
