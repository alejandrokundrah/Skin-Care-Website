import { useEffect, useState } from 'react';
import App from './App';
import Admin from './admin/Admin';

/** `#/admin…` is the admin demo; every other address is the store. */
export default function Root() {
  const [path, setPath] = useState(window.location.hash);
  useEffect(() => {
    const sync = () => setPath(window.location.hash);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const admin = path === '#/admin' || path.startsWith('#/admin/');
  useEffect(() => {
    if (admin) return;
    document.title = 'Glamorify — Timeless beauty & luxury skincare';
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView?.({ behavior: 'instant' });
  }, [admin]);
  return admin ? <Admin path={path} /> : <App />;
}
