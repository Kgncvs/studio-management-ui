// Salonların veya ders türlerinin doluluğunu gösterir. Oranı API hesaplar.
import Meter from './Meter.jsx';

export default function OccupancyTable({ caption, rows }) {
  return (
    <table className="occupancy">
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only"><tr><th scope="col">Ad</th><th scope="col">Dolu yer</th><th scope="col">Oran</th></tr></thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <th scope="row">{row.name}</th>
            <td className="occupancy-seats">
              {row.sessions
                ? `${row.sessions} ders, ${row.seated}/${row.capacity} yer${row.waiting ? `, ${row.waiting} bekliyor` : ''}`
                : 'Ders yok'}
            </td>
            <td className="occupancy-rate"><strong>%{row.rate}</strong><Meter value={row.seated} max={row.capacity} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
