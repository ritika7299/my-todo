import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css'
import './home.css'       // auther ritika 4-11-2025
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
