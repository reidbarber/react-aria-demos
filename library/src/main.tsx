import '@fontsource/archivo-black/latin-400.css';
import '@fontsource-variable/archivo/wght.css';
import './shared/base.css';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
