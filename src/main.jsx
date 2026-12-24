// React uygulamasını başlatır ve ortak stil dosyalarını yükler.
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { restoreTheme } from './utils/theme.js';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/sofia-sans-extra-condensed/wght.css';
import './styles/studio-theme.css';
import './styles/styles.css';

restoreTheme();
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
