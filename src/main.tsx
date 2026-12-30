import {createRoot} from 'react-dom/client';
import '@fontsource-variable/google-sans';
import './style.css';
import {App} from './App.tsx';
try{const p=new URLSearchParams(location.search).get('p')||localStorage.getItem('elkhat-p');if(p){document.documentElement.dataset.p=p;localStorage.setItem('elkhat-p',p)}}catch{}
createRoot(document.getElementById('root')!).render(<App/>);
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js');
