import {createRoot} from 'react-dom/client';
import '@fontsource/varela-round';
import '@fontsource/noto-sans-arabic/arabic-400.css';
import './style.css';
import {App} from './App.tsx';
try{localStorage.removeItem('elkhat-p');localStorage.removeItem('elkhat-f')}catch{}
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js');
