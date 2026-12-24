// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
import { useEffect, useRef, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { pageTitle } from './components/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import MemberPage from './pages/MemberPage.jsx';
import MemberRecordsPage from './pages/MemberRecordsPage.jsx';
import RegistrationsPage from './pages/RegistrationsPage.jsx';
import DuesPage from './pages/DuesPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || 'home');
  useEffect(() => {
    const navigate = () => { setRoute(window.location.hash.slice(1) || 'home'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  // #dues/3 adresinde page "dues", param "3" olur. Kimlik buradan sayfaya özellik olarak geçer.
  const [page, param] = route.split('/');
  useEffect(() => { document.title = `${pageTitle(page) || 'Sayfa bulunamadı'} | Kırmızı Köşe`; }, [page]);
  // Tıklanan bağlantı eski sayfayla birlikte kalkınca odak boşta kalır; yeni sayfanın başlığına taşınır.
  const lastRoute = useRef(route);
  useEffect(() => {
    // İlk açılışta odak taşınmaz; Tab tuşu sayfanın başından başlar.
    if (lastRoute.current === route) return;
    lastRoute.current = route;
    if (document.activeElement === document.body && !document.querySelector('dialog[open]')) {
      document.querySelector('main h1')?.focus({ preventScroll: true });
    }
  }, [route]);
  let content;
  if (page === 'home') content = <HomePage/>;
  else if (['rooms', 'trainers', 'lessons'].includes(page)) content = <CatalogPage key={page} kind={page}/>;
  else if (page === 'sessions') content = <SessionsPage key={route} startCreating={param === 'new'} editId={Number(param) || null}/>;
  else if (page === 'members') content = <MembersPage key={route} startCreating={param === 'new'}/>;
  else if (page === 'member') content = <MemberPage key={route} memberId={Number(param) || 0}/>;
  else if (page === 'registrations') content = <RegistrationsPage key={page} sessionId={Number(param) || null}/>;
  else if (page === 'member-lessons' || (page === 'dues' && param)) content = <MemberRecordsPage key={page} kind={page} memberId={param}/>;
  else if (page === 'dues') content = <DuesPage/>;
  else if (page === 'reports') content = <ReportsPage/>;
  else content = <section className="panel"><h1 tabIndex={-1}>Sayfa bulunamadı</h1><p className="muted">Adresi kontrol edin veya menüden bir sayfa seçin.</p><a href="#home" className="button primary">Genel Bakış’a dön</a></section>;
  return <DashboardLayout page={page}>{content}</DashboardLayout>;
}
