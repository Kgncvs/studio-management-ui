// Kişinin baş harflerini gösterir; ad her zaman yanında yazdığı için ekran okuyucu atlar.
import { initials } from '../utils/initials.js';

export default function Avatar({ name, large = false }) {
  return <span className={`avatar ${large ? 'is-large' : ''}`} aria-hidden="true">{initials(name)}</span>;
}
