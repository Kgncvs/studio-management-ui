// Yükleme, hata, boş liste ve veri hazır durumlarını ekranda ayırır.
import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// Kayıt bitince kapanan formdan sonra odağı alır; klavye kullanan kişi sayfada yerini kaybetmez.
export function SuccessMessage({ children }) {
  const ref = useRef(null);
  useEffect(() => ref.current.focus(), []);
  return <p ref={ref} className="success" role="status" tabIndex={-1}>{children}</p>;
}
export function ErrorMessage({ error, retry }) {
  if (!error) return null;
  return <div className="feedback error" role="alert"><strong>{error.status === 400 ? 'Form bilgilerini kontrol edin' : error.status === 409 ? 'Bu işlem yapılamaz' : error.status ? `İstek tamamlanamadı (${error.status})` : 'Bağlantı sorunu'}</strong><p>{error.message}</p>{error.details?.length > 0 && <ul>{error.details.map((text, i) => <li key={i}>{text}</li>)}</ul>}{retry && <button className="button secondary" onClick={retry}>Tekrar dene</button>}</div>;
}
// Boş listede ne olduğunu ve varsa sonraki adımı (children) gösterir.
export function EmptyState({ icon = 'search', title, text, children }) {
  return <div className="feedback empty"><Icon name={icon} size={24} /><div role="status"><strong>{title}</strong>{text && <p>{text}</p>}</div>{children}</div>;
}
export function Resource({ resource, children, empty = 'Henüz kayıt bulunmuyor.', emptyTitle = 'Kayıt bulunamadı', emptyIcon, emptyAction }) {
  // Yenileme sırasında eski liste ekranda kalır; yükleme yazısı yalnızca ilk açılışta çıkar.
  if (resource.loading && resource.data === null) return <div className="feedback loading" role="status"><span className="spinner" /> Veriler yükleniyor…</div>;
  if (resource.error) return <ErrorMessage error={resource.error} retry={resource.reload} />;
  if (Array.isArray(resource.data) && resource.data.length === 0) return <EmptyState icon={emptyIcon} title={emptyTitle} text={empty}>{emptyAction}</EmptyState>;
  return resource.data !== null ? children(resource.data) : null;
}
// Sayfadaki veriyi yeniden ister; ana düğmeyle yarışmasın diye yalnızca simgedir.
export function RefreshButton({ onClick }) {
  return <button type="button" className="icon-button" aria-label="Sayfayı yenile" title="Yenile" onClick={onClick}><Icon name="refresh" size={19} /></button>;
}
export function PageHeading({ title, description, children }) {
  return <div className="page-heading"><div><h1 tabIndex={-1}>{title}</h1><p className="muted">{description}</p></div><div className="heading-actions">{children}</div></div>;
}
