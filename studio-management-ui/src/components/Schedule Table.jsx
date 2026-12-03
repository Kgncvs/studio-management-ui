export default function ScheduleTable({ rows }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Saat</th>
          <th>Ders</th>
          <th>Salon</th>
          <th>Eğitmen</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((s) => (
          <tr key={s.id}>
            <td>{s.time}</td>
            <td>{s.lesson}</td>
            <td>{s.room}</td>
            <td>{s.trainer}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
