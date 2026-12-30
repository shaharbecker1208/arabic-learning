import {createRoot} from 'react-dom/client';
import '@fontsource-variable/rubik';
import '@fontsource-variable/fredoka';
import './style.css';
import {App} from './App.tsx';
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js');
