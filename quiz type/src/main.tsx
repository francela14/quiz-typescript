import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client'
import App from './App'
import './style/Global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
