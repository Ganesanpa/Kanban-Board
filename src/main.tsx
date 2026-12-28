import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App'
import { installDevGuards } from './stores/devGuards'
import { installTabSync } from './stores/tabSync'

installDevGuards()
installTabSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)