// Küçük ekranlarda sayfa adını ve menüyü açıp kapatan düğmeyi gösterir.
import Icon from './Icon.jsx';

export default function Toolbar({ pageLabel, menuOpen, toggleMenu }) {
  return <header className="toolbar">
    <button id="menu-toggle" type="button" className="icon-button" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={toggleMenu}>
      <Icon name={menuOpen ? 'close' : 'menu'} />
    </button>
    <strong>{pageLabel}</strong>
  </header>;
}
