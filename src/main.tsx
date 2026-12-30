import {createRoot} from 'react-dom/client';
// five typefaces on trial; the browser only downloads the one in use
import '@fontsource-variable/rubik';import '@fontsource-variable/heebo';import '@fontsource-variable/assistant';import '@fontsource/varela-round';
import '@fontsource/ibm-plex-sans-hebrew/400.css';import '@fontsource/ibm-plex-sans-hebrew/500.css';import '@fontsource/ibm-plex-sans-hebrew/600.css';import '@fontsource/ibm-plex-sans-hebrew/700.css';
import './style.css';
import {App} from './App.tsx';
try{localStorage.removeItem('elkhat-p')}catch{}
try{const f=new URLSearchParams(location.search).get('f')||localStorage.getItem('elkhat-f');if(f){document.documentElement.dataset.f=f;localStorage.setItem('elkhat-f',f)}}catch{}
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js');
