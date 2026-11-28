import { useEffect, useState } from 'react';

// Hash routing so the static build works on any host without server rewrites.
// Station QR codes deep-link here, e.g. #/union?zone=york or #/union/route/ttc-to-go/step/1
export interface Route { path: string; query: URLSearchParams }

function read(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [path, q] = raw.split('?');
  return { path: path || '/', query: new URLSearchParams(q || '') };
}

export function useRoute(): Route {
  const [r, setR] = useState<Route>(read);
  useEffect(() => {
    const on = () => setR(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

export const go = (path: string) => { window.location.hash = path; };
export const back = (fallback = '/') => {
  if (window.history.length > 1) window.history.back(); else go(fallback);
};
