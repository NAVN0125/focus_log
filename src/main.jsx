import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import FocusLog from './focus-log.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FocusLog />
  </StrictMode>,
)
