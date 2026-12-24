// Sol menü bağlantılarını gruplar ve açık sayfayı işaretler.
import Icon from './Icon.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const groups = [
  { label: 'Günlük işler', links: [
    ['home', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'], ['dues', 'Aidatlar', 'dues'],
    ['reports', 'Raporlar', 'reports'],
  ] },
  { label: 'Kulüp ayarları', links: [
    ['rooms', 'Salonlar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'], ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

const navigation = groups.flatMap((group) => group.links);
// Menüde olmayan alt sayfalar Üyeler listesinden açılır.
const subPages = { member: 'Üye Profili', 'member-lessons': 'Üyenin Dersleri' };
export const pageTitle = (page) => subPages[page] || navigation.find(([id]) => id === page)?.[1];

export default function Sidebar({ page: current, onNavigate, open }) {
  const page = Object.hasOwn(subPages, current) ? 'members' : current;
  return <aside id="main-navigation" className={`sidebar ${open ? 'is-open' : ''}`}>
    <a className="brand" href="#home" onClick={onNavigate}>
      {/* Üstten görünen ring; sol alttaki direk kırmızı köşedir. */}
      <svg className="brand-mark" width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path d="M7 7h22v22H7zM11.5 11.5h13v13h-13z" fill="none" stroke="#fff" strokeWidth="2" /><path d="M3 3h8v8H3zM25 3h8v8h-8zM25 25h8v8h-8z" fill="#fff" /><path d="M2 21h13v13H2z" fill="var(--red)" /></svg>
      <span>Kırmızı Köşe <small>Dövüş Kulübü</small></span>
    </a>
    <nav aria-label="Ana menü">
      {groups.map(({ label, links }) => <div className="nav-group" key={label} role="group" aria-label={label}>
        <p className="nav-label" aria-hidden="true">{label}</p>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate} aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}>
          <Icon name={icon} />{linkLabel}
        </a>)}
      </div>)}
    </nav>
    <ThemeToggle />
  </aside>;
}
