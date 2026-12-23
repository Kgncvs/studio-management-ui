// Simge, başlık, değer ve isteğe bağlı açıklama gösterir; href verilirse ilgili sayfaya bağlantı olur. Veri istemez.
import Icon from './Icon.jsx';

export default function StatCard({ label, value, detail, href, icon }) {
  const Tag = href ? 'a' : 'div';
  return <Tag className="stat" href={href}>
    {icon && <span className="stat-icon"><Icon name={icon} /></span>}
    <span className="stat-text"><span className="stat-label">{label}</span> <strong>{value}</strong>{detail && <> <small>{detail}</small></>}</span>
  </Tag>;
}
