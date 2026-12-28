// Dört renk temasından birini seçtirir: Kobalt, Mor, Lime, Turuncu.
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { applyTheme, currentTheme, themes } from '../utils/theme.js';

export default function ThemePicker() {
  const [theme, setTheme] = useState(currentTheme);
  // Kişi seçim yapmadıysa cihazın teması değişince işaretli seçenek de değişir.
  useEffect(() => {
    const device = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setTheme(currentTheme());
    device.addEventListener('change', update);
    return () => device.removeEventListener('change', update);
  }, []);
  function change(next) {
    const apply = () => { applyTheme(next); flushSync(() => setTheme(next)); };
    // Tarayıcı destekliyorsa temalar arasında yumuşak geçilir, desteklemiyorsa tema hemen değişir.
    // Art arda basılınca yarım kalan geçiş atlanır; tema yine değiştiği için bu hata sayılmaz.
    if (document.startViewTransition) document.startViewTransition(apply).ready.catch(() => {});
    else apply();
  }
  return <div className="theme-picker" role="group" aria-label="Renk teması">
    <p className="nav-label" aria-hidden="true">Renk teması</p>
    <div className="theme-options">
      {themes.map(({ id, label, color }) => <button key={id} type="button" aria-pressed={theme === id} onClick={() => change(id)}>
        <i aria-hidden="true" style={{ background: color }} />{label}
      </button>)}
    </div>
  </div>;
}
