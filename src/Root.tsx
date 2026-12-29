import { useEffect, useState } from 'react';
import App from './App';
import Admin from './admin/Admin';

// `#admin` is a common typo for `#/admin`, so treat them the same.
const readPath = () => window.location.hash.replace(/^#admin(?=\/|$)/, '#/admin');

/** `#/admin…` is the admin demo; every other address is the store. */
export default function Root() {
  const [path, setPath] = useState(readPath);
  useEffect(() => {
    const sync = () => setPath(readPath());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const admin = path === '#/admin' || path.startsWith('#/admin/');
  useEffect(() => {
    if (admin) return;
    document.title = 'avéya — Natural skincare';
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView?.({ behavior: 'instant' });
  }, [admin]);
  return admin ? <Admin path={path} /> : <App />;
}
