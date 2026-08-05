import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AppStore } from './store/AppStore.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStore>
      <App />
    </AppStore>
  </StrictMode>,
);
