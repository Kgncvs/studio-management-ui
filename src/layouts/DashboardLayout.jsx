// Ortak menü, üst çubuk ve alt bilgiyi korur; children içine o anki sayfa gelir.
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Sidebar, { pageTitle } from '../components/Sidebar.jsx';
import Toolbar from '../components/Toolbar.jsx';
import AppFooter from '../components/AppFooter.jsx';

export default function DashboardLayout({ page, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef(null);
  const pageLabel = pageTitle(page) || 'Sayfa bulunamadı';

  function closeMenu(restoreFocus = false) {
    setMenuOpen(false);
    if (restoreFocus) document.getElementById('menu-toggle')?.focus();
  }

  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('#main-navigation [aria-current="page"]')?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        document.getElementById('menu-toggle')?.focus();
      }
    }
    // Ekran genişlerse menü kalıcı görünür; içeriğin kapalı kalmaması için açık durumu sıfırlanır.
    const narrow = window.matchMedia('(max-width: 760px)');
    const handleWidth = () => { if (!narrow.matches) setMenuOpen(false); };
    window.addEventListener('keydown', handleKey);
    narrow.addEventListener('change', handleWidth);
    return () => {
      window.removeEventListener('keydown', handleKey);
      narrow.removeEventListener('change', handleWidth);
    };
  }, [menuOpen]);

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      // Açık menüde içerik inert olur; odak için önce menü kapanmalıdır.
      if (menuOpen) flushSync(() => closeMenu());
      contentRef.current?.focus();
    }}>İçeriğe geç</a>
    <Sidebar page={page} open={menuOpen} onNavigate={() => {
      if (menuOpen) {
        // Menü açıkken içerik inert olur; odak verilmeden önce bu durum kalkmalıdır.
        flushSync(() => closeMenu());
        contentRef.current?.focus();
      }
    }} />
    {menuOpen && <button type="button" tabIndex={-1} className="menu-backdrop" aria-label="Menüyü kapat" onClick={() => closeMenu(true)} />}
    <div className="workspace">
      <Toolbar pageLabel={pageLabel} menuOpen={menuOpen} toggleMenu={() => menuOpen ? closeMenu(true) : setMenuOpen(true)} />
      <main ref={contentRef} id="main-content" tabIndex={-1} inert={menuOpen}>{children}</main>
      <AppFooter inert={menuOpen} />
    </div>
  </div>;
}
