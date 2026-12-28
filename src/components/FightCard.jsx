// Öne çıkan dersi maç afişi gibi gösterir: solda ders (ana vurgu renginde), ortada saat, sağda salon.
export default function FightCard({ label, detail, session, message, onOpen }) {
  if (!session) return <p className="fight-card is-empty">{message}</p>;
  return <button type="button" className="fight-card" onClick={() => onOpen({ id: session.id })}>
    <span className="corner corner-lesson"><strong>{session.lesson}</strong> <span>Eğitmen: {session.trainer}</span></span>{' '}
    <span className="fight-time"><span>{label}</span> <strong>{session.time}</strong>{detail && <> <span className="fight-wait">{detail}</span></>}</span>{' '}
    <span className="corner corner-room"><strong>{session.room}</strong> <span>Oturumu düzenle</span></span>
  </button>;
}
