import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './Utils/pwaInstall'
import App from './components/App'
import { PlanProvider } from './context/PlanContext'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PlanProvider>
      <App />
    </PlanProvider>
  </StrictMode>,
)
