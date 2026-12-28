// Aidatın durumunu yazı ve renkle gösterir.
export default function DueBadge({ isPaid, isRecorded = true }) {
  if (!isRecorded) return <span className="badge">Henüz kaydedilmedi</span>;
  return <span className={`badge ${isPaid ? 'paid' : 'unpaid'}`}>{isPaid ? 'Ödendi' : 'Bekliyor'}</span>;
}
