import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/jost';
import './styles.css';
import { App } from './App';

// createRoot, а не hydrateRoot: корзина и избранное лежат в браузере, поэтому готовый HTML может отличаться от первого рендера.
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter></StrictMode>);
