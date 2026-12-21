import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/clean-ui.css'
import OpsPilotApp from './OpsPilotApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OpsPilotApp />
  </StrictMode>,
)
