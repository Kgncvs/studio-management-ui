// Dolu yerleri çubukla gösterir. Sayı her zaman yanında yazılır; çubuk tek başına bilgi taşımaz.
export default function Meter({ value, max }) {
  const size = max > 0 ? Math.min(1, value / max) : 0;
  return <span className={`meter ${size === 1 ? 'is-full' : ''}`} style={{ '--size': size }} aria-hidden="true" />;
}
