// Öne çıkan dersi maç afişi gibi gösterir: solda kırmızı köşe (ders), sağda mavi köşe (salon), ortada saat.
export default function FightCard({ label, detail, session, message }) {
  if (!session) return <p className="fight-card is-empty">{message}</p>;
  return <a className="fight-card" href={`#sessions/${session.id}`}>
    <span className="corner corner-red"><strong>{session.lesson}</strong> <span>Eğitmen: {session.trainer}</span></span>{' '}
    <span className="fight-time"><span>{label}</span> <strong>{session.time}</strong>{detail && <> <span className="fight-wait">{detail}</span></>}</span>{' '}
    <span className="corner corner-blue"><strong>{session.room}</strong> <span>Oturumu aç</span></span>
  </a>;
}
