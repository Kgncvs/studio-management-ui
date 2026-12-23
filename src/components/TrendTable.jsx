// Son altı ayın tahsilatı. Aylar ve tutarlar bir tablodur; çubuk aynı tutarı uzunlukla gösterir.
import { money } from '../api.js';
import { periodLabel } from '../utils/dates.js';

export default function TrendTable({ trend }) {
  const highest = Math.max(...trend.map((row) => row.total));
  return (
    <table className="trend">
      <caption className="sr-only">Son altı ayın tahsilatı</caption>
      <thead className="sr-only"><tr><th scope="col">Ay</th><th scope="col">Tahsilat</th></tr></thead>
      <tbody>
        {trend.map((row) => (
          <tr key={row.month}>
            <th scope="row">{periodLabel(row.month)}</th>
            <td>
              <span className="trend-bar" style={{ '--size': highest ? row.total / highest : 0 }} aria-hidden="true" />
              <span className="trend-value">{money(row.total)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
