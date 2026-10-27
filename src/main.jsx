import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './Utils/pwaInstall'
import App from './components/App'
import SystemMessages from './components/SystemMessages'
import { PlanProvider } from './context/PlanContext'
import { watchAccountChanges } from './Utils/accountSession'

const stopAccountWatch = watchAccountChanges(window, () => window.location.reload());
if (import.meta.hot) import.meta.hot.dispose(stopAccountWatch);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PlanProvider>
      <App />
      <SystemMessages />
    </PlanProvider>
  </StrictMode>,
)
