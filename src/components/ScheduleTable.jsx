// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
import { dateLabel } from '../api.js';
import LessonDot from './LessonDot.jsx';

export default function ScheduleTable({ sessions, showDate = false, onEdit }) {
  return <table className="schedule-table">
    <caption className="sr-only">Ders programı</caption>
    <thead><tr>{showDate && <th scope="col">Tarih</th>}<th scope="col">Saat</th><th scope="col">Ders</th><th scope="col">Salon</th><th scope="col">Eğitmen</th><th scope="col"><span className="sr-only">İşlem</span></th></tr></thead>
    <tbody>{sessions.map((session) => {
      const label = `${session.lesson}, ${session.time} oturumunu düzenle`;
      return <tr key={session.id}>
        {showDate && <td className="cell-date">{dateLabel(session.date)}</td>}
        <td className="cell-time">{session.time}</td>
        <td className="cell-lesson"><span className="lesson-tag"><LessonDot lesson={session.lesson} />{session.lesson}</span></td>
        <td className="cell-room">{session.room}</td>
        <td className="cell-trainer">{session.trainer}</td>
        <td className="cell-action">{onEdit
          ? <button type="button" className="text-button" aria-label={label} onClick={() => onEdit(session)}>Düzenle</button>
          : <a className="text-button" href={`#sessions/${session.id}`} aria-label={label}>Düzenle</a>}</td>
      </tr>;
    })}</tbody>
  </table>;
}
