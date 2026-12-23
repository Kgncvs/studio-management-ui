// Açık ve koyu tema arasında geçiş yapar.
import { useEffect, useState } from 'react';
import { applyTheme, currentTheme } from '../utils/theme.js';
import Icon from './Icon.jsx';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);
  // Kişi seçim yapmadıysa cihazın teması değişince düğmenin yazısı da değişir.
  useEffect(() => {
    const device = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setTheme(currentTheme());
    device.addEventListener('change', update);
    return () => device.removeEventListener('change', update);
  }, []);
  const next = theme === 'dark' ? 'light' : 'dark';
  return <button type="button" className="theme-toggle" onClick={() => { applyTheme(next); setTheme(next); }}>
    <Icon name={next === 'dark' ? 'moon' : 'sun'} />{next === 'dark' ? 'Koyu temaya geç' : 'Açık temaya geç'}
  </button>;
}
