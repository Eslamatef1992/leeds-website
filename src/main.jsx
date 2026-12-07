import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { SettingsProvider } from './lib/settings';
import { LangProvider } from './lib/i18n';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LangProvider><SettingsProvider><App /></SettingsProvider></LangProvider>
    </BrowserRouter>
  </StrictMode>
);
