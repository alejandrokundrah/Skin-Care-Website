import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/hanken-grotesk';
import Root from './Root';
import './styles.css';

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>);

// Hide the loading screen once images and fonts are in, or after 4s on a slow connection.
const loader = document.getElementById('loader');
const loaded = new Promise<void>((done) => (document.readyState === 'complete' ? done() : window.addEventListener('load', () => done(), { once: true })));
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
void Promise.race([Promise.all([loaded, document.fonts.ready, wait(500)]), wait(4000)]).then(() => {
  loader?.classList.add('done');
  setTimeout(() => loader?.remove(), 500);
});
